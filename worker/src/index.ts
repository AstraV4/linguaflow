import Anthropic from "@anthropic-ai/sdk";
// Consignes partagées avec le site : une seule source de vérité.
import { SCENARIOS, buildPrompt, REPLY_SCHEMA, LEVELS, LIMITS } from "../../src/lib/prompt.js";

interface Env {
  ANTHROPIC_API_KEY: string;
  ANTHROPIC_BASE_URL?: string; // tests locaux uniquement
  ALLOWED_ORIGINS: string;
  MODEL: string;
  LIMITER: RateLimit;
}

type Turn = { role: "ai" | "me"; text: string };

function cors(origin: string | null, env: Env): Record<string, string> {
  const allowed = env.ALLOWED_ORIGINS.split(",").map((s) => s.trim());
  const ok = origin && (allowed.includes(origin) || /^http:\/\/localhost:\d+$/.test(origin));
  return ok
    ? { "Access-Control-Allow-Origin": origin!, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400", Vary: "Origin" }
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
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get("Origin");
    const headers = cors(origin, env);
    const url = new URL(request.url);

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (url.pathname === "/health") return json({ ok: true }, 200, headers);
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
