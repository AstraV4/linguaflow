import Anthropic from "@anthropic-ai/sdk";
// Consignes partagées avec le site : une seule source de vérité.
import { SCENARIOS, buildPrompt, REPLY_SCHEMA, LEVELS, LIMITS } from "../../src/lib/prompt.js";

interface Env {
  ANTHROPIC_API_KEY: string;
  ANTHROPIC_BASE_URL?: string; // tests locaux uniquement
  ALLOWED_ORIGINS: string;
  MODEL: string;
  LIMITER: RateLimit;
  // Voix de Flo (ElevenLabs) : facultatif. Sans ces deux secrets, le site garde la voix du navigateur.
  ELEVENLABS_API_KEY?: string;
  FLO_VOICE_ID?: string;
  ELEVENLABS_BASE_URL?: string; // tests locaux uniquement
  TTS_MODEL: string;
  TTS_LIMITER: RateLimit;
}

const TTS_MAX_CHARS = 400;
// Réglages de la voix de Flo : expressive (stabilité moyenne), fidèle à la voix créée, débit naturel.
// Voix posée (stabilité plus haute, style plus sobre) pour éviter l'effet « cri ». Générée un peu plus vite (1,09) :
// le site la rejoue à 0,92 sans conserver la hauteur, ce qui l'abaisse d'environ 1,4 demi-ton à rythme normal.
const FLO_VOICE_SETTINGS = { stability: 0.65, similarity_boost: 0.8, style: 0, use_speaker_boost: true, speed: 1.09 };

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Voix de Flo : renvoie un MP3, mis en cache (une phrase déjà dite n'est jamais refacturée). */
async function tts(request: Request, env: Env, ctx: ExecutionContext, headers: Record<string, string>): Promise<Response> {
  const key = env.ELEVENLABS_API_KEY?.trim();
  const voice = env.FLO_VOICE_ID?.trim();
  if (!key || !voice) return json({ error: "tts_unavailable" }, 503, headers);
  let text = "";
  let lang = "";
  try {
    const raw = (await request.json()) as Record<string, unknown>;
    text = typeof raw?.text === "string" ? raw.text.replace(/\s+/g, " ").trim() : "";
    lang = raw?.lang === "es" ? "es" : ""; // espagnol : langue imposée au modèle (sinon détection automatique)
  } catch { /* corps invalide */ }
  if (!text || text.length > TTS_MAX_CHARS) return json({ error: "bad_request" }, 400, headers);

  const id = await sha256(`${env.TTS_MODEL}|${voice}|${JSON.stringify(FLO_VOICE_SETTINGS)}|${lang ? `${lang}|` : ""}${text}`);
  const cacheKey = new Request(`https://tts-cache.linguaflow/${id}.mp3`);
  const cache = caches.default;
  const hit = await cache.match(cacheKey);
  const audioHeaders = { ...headers, "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=2592000, immutable" };
  if (hit) return new Response(hit.body, { status: 200, headers: { ...audioHeaders, "X-Cache": "HIT" } });

  // Limite par adresse IP, uniquement pour les phrases à générer (le cache reste illimité).
  const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
  const { success } = await env.TTS_LIMITER.limit({ key: ip });
  if (!success) return json({ error: "rate_limited" }, 429, headers);

  const upstream = await fetch(`${env.ELEVENLABS_BASE_URL || "https://api.elevenlabs.io"}/v1/text-to-speech/${encodeURIComponent(voice)}?output_format=mp3_44100_64`, {
    method: "POST",
    headers: { "xi-api-key": key, "Content-Type": "application/json", Accept: "audio/mpeg" },
    body: JSON.stringify({ text, model_id: env.TTS_MODEL, voice_settings: FLO_VOICE_SETTINGS, ...(lang ? { language_code: lang } : {}) }),
  });
  if (!upstream.ok) {
    console.error(`ElevenLabs ${upstream.status}: ${(await upstream.text()).slice(0, 300)}`);
    const code = upstream.status === 401 ? "server_misconfigured" : upstream.status === 429 ? "rate_limited" : "upstream";
    return json({ error: code }, upstream.status === 429 ? 429 : 502, headers);
  }
  const audio = await upstream.arrayBuffer();
  ctx.waitUntil(cache.put(cacheKey, new Response(audio, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=2592000" } })));
  return new Response(audio, { status: 200, headers: { ...audioHeaders, "X-Cache": "MISS" } });
}

type Turn = { role: "ai" | "me"; text: string };

function cors(origin: string | null, env: Env): Record<string, string> {
  const allowed = env.ALLOWED_ORIGINS.split(",").map((s) => s.trim());
  const ok = origin && (allowed.includes(origin) || /^http:\/\/localhost:\d+$/.test(origin));
  return ok
    ? { "Access-Control-Allow-Origin": origin!, "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400", Vary: "Origin" }
    : { Vary: "Origin" };
}

function json(body: unknown, status: number, headers: Record<string, string>): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...headers } });
}

function parseBody(raw: unknown): { level: string; scenarioId: string; history: Turn[] } | null {
  if (!raw || typeof raw !== "object") return null;
  const { level, scenarioId, history } = raw as Record<string, unknown>;
  if (typeof level !== "string" || !LEVELS.includes(level)) return null;
  if (typeof scenarioId !== "string" || !SCENARIOS.some((s) => s.id === scenarioId)) return null;
  if (!Array.isArray(history) || history.length < 1 || history.length > LIMITS.maxMessages) return null;
  const turns: Turn[] = [];
  for (const t of history) {
    if (!t || typeof t !== "object") return null;
    const { role, text } = t as Record<string, unknown>;
    if ((role !== "ai" && role !== "me") || typeof text !== "string") return null;
    const clean = text.trim();
    if (!clean || clean.length > LIMITS.maxChars) return null;
    turns.push({ role, text: clean });
  }
  if (turns[turns.length - 1].role !== "me") return null;
  return { level, scenarioId, history: turns };
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const origin = request.headers.get("Origin");
    const headers = cors(origin, env);
    const url = new URL(request.url);

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (url.pathname === "/health") return json({ ok: true, voice: !!(env.ELEVENLABS_API_KEY?.trim() && env.FLO_VOICE_ID?.trim()) }, 200, headers);
    if (url.pathname === "/tts" && request.method === "POST") {
      if (!headers["Access-Control-Allow-Origin"]) return json({ error: "origin_not_allowed" }, 403, headers);
      try { return await tts(request, env, ctx, headers); } catch (e) { console.error(e); return json({ error: "internal" }, 500, headers); }
    }
    if (url.pathname !== "/chat" || request.method !== "POST") return json({ error: "not_found" }, 404, headers);
    if (!headers["Access-Control-Allow-Origin"]) return json({ error: "origin_not_allowed" }, 403, headers);

    const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
    const { success } = await env.LIMITER.limit({ key: ip });
    if (!success) return json({ error: "rate_limited" }, 429, headers);

    let body: ReturnType<typeof parseBody>;
    try {
      body = parseBody(await request.json());
    } catch {
      body = null;
    }
    if (!body) return json({ error: "bad_request" }, 400, headers);

    const scenario = SCENARIOS.find((s) => s.id === body!.scenarioId)!;
    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY.trim(), baseURL: env.ANTHROPIC_BASE_URL || undefined });

    try {
      const response = await client.beta.messages.create({
        model: env.MODEL,
        max_tokens: 4000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: { effort: "low", format: { type: "json_schema", schema: REPLY_SCHEMA } },
        messages: [{ role: "user", content: buildPrompt({ level: body.level, scenario, history: body.history }) }],
      });

      if (response.stop_reason === "refusal") return json({ error: "refusal" }, 200, headers);
      const text = response.content.find((b) => b.type === "text");
      if (!text || text.type !== "text") return json({ error: "empty" }, 502, headers);
      return json(JSON.parse(text.text), 200, headers);
    } catch (error) {
      if (error instanceof Anthropic.RateLimitError) return json({ error: "rate_limited" }, 429, headers);
      if (error instanceof Anthropic.AuthenticationError) {
        console.error("Clé API invalide ou absente");
        return json({ error: "server_misconfigured" }, 500, headers);
      }
      if (error instanceof Anthropic.APIError) {
        console.error(`Erreur API ${error.status}: ${error.message}`);
        return json({ error: "upstream" }, 502, headers);
      }
      console.error(error);
      return json({ error: "internal" }, 500, headers);
    }
  },
} satisfies ExportedHandler<Env>;
