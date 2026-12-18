// Fournisseurs du coach IA :
// - dans un artefact Claude : capacités `sample` (Claude) et `dictation` ;
// - sur le site public : le Worker Cloudflare (VITE_COACH_URL) et la reconnaissance vocale du navigateur.
import { buildPrompt } from './prompt.js'
export { SCENARIOS, buildPrompt } from './prompt.js'

const COACH_URL = (import.meta.env.VITE_COACH_URL || '').replace(/\/+$/, '')

const cache = {}
export function useCapability(name) {
  if (!cache[name]) {
    cache[name] = new Promise((resolve) => {
      const tryUse = (n = 0) => {
        const c = typeof window !== 'undefined' && window.claude
        if (c && typeof c.use === 'function') c.use(name).then(resolve, () => resolve(null))
        else if (n < (COACH_URL ? 4 : 20)) setTimeout(() => tryUse(n + 1), 250)
        else resolve(null)
      }
      tryUse()
    })
  }
  return cache[name]
}

// Ramène les deux formats de réponse à une forme unique pour l'interface.
function normalize(r, text) {
  r = r && typeof r === 'object' ? r : {}
  const correction = r.has_error && r.corrected
    ? { original: String(r.original || text), corrected: String(r.corrected), explanation_fr: String(r.explanation_fr || '') }
    : null
  return {
    reply: String(r.reply || '…'),
    fr: r.reply_fr ? String(r.reply_fr) : '',
    tip: r.tip ? String(r.tip) : '',
    correction,
    suggestions: Array.isArray(r.suggestions) ? r.suggestions.slice(0, 2).map(String) : [],
  }
}

function fail(code) { const e = new Error(code); e.code = code; return e }

/** Renvoie { kind, ask(level, scenario, history, signal) } ou null si aucun coach n'est disponible. */
export async function getCoach() {
  const sample = await useCapability('sample')
  if (sample) {
    return {
      kind: 'claude',
      ask: async (level, scenario, history, signal) => {
        const res = await sample.json(buildPrompt({ level, scenario, history }), { signal, cache: false, modelTier: 'default' })
        return normalize(res, history[history.length - 1].text)
      },
    }
  }
  if (COACH_URL) {
    return {
      kind: 'remote',
      ask: async (level, scenario, history, signal) => {
        let res
        try {
          res = await fetch(`${COACH_URL}/chat`, {
            method: 'POST', signal, headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ level, scenarioId: scenario.id, history: history.slice(-24).map(({ role, text }) => ({ role, text: text.slice(0, 600) })) }),
          })
        } catch (e) { if (signal?.aborted) throw e; throw fail('network') }
        const data = await res.json().catch(() => ({}))
        if (res.status === 429) throw fail('rate_limited')
        if (!res.ok) throw fail(data.error || 'upstream')
        if (data.error) throw fail(data.error)
        return normalize(data, history[history.length - 1].text)
      },
    }
  }
  return null
}

/** Dictée : celle de Claude si disponible, sinon la reconnaissance vocale du navigateur (Chrome, Edge, Safari). */
export async function getDictation(lang = 'en') {
  // Espagnol : reconnaissance du navigateur réglée sur es-ES (la dictée intégrée reste utilisée pour l'anglais).
  const d = lang === 'en' ? await useCapability('dictation') : null
  if (d) return d
  const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)
  if (!SR) return null
  let rec = null
  const cbs = { partial: () => {}, final: () => {}, state: () => {} }
  return {
    onPartial: (f) => { cbs.partial = f },
    onFinal: (f) => { cbs.final = f },
    onState: (f) => { cbs.state = f },
    start: async () => {
      rec = new SR()
      rec.lang = lang === 'es' ? 'es-ES' : 'en-US'; rec.interimResults = true; rec.continuous = true
      rec.onstart = () => cbs.state({ state: 'listening' })
      rec.onend = () => cbs.state({ state: 'idle', reason: 'stopped' })
      rec.onerror = (e) => { cbs.state({ state: 'idle', reason: e.error }); if (e.error === 'not-allowed') cbs.denied?.() }
      rec.onresult = (e) => {
        let interim = ''
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const t = e.results[i][0].transcript
          if (e.results[i].isFinal) cbs.final({ text: t.trim() }); else interim += t
        }
        cbs.partial({ text: interim.trim() })
      }
      rec.start()
    },
    stop: async () => { rec?.stop() },
  }
}
