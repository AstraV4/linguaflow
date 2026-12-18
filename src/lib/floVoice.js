// Voix de Flo : voix ElevenLabs créée pour la mascotte, servie par le Worker du coach (/tts).
// Repli automatique sur la synthèse du navigateur (hauteur naturelle) si la voix n'est pas disponible.
import { speak, onSpeak } from './speech.js'
import { playUrl, stopAudio } from './audioPlayer.js'

const BASE = (import.meta.env.VITE_COACH_URL || '').replace(/\/+$/, '')
const FALLBACK = { accent: 'UK', pitch: 1.0, rate: 1.0, recorded: false }
// La voix ElevenLabs est rejouée à 0,92 sans conserver la hauteur : environ 1,4 demi-ton plus grave
// (le Worker la génère à la vitesse 1,09 pour garder un rythme naturel).
const FLO_RATE = 0.92
const MAX = 400

let status = null // Promise<boolean> : la voix de Flo est-elle disponible ?
export function floVoiceAvailable() {
  if (!status) {
    status = !BASE ? Promise.resolve(false)
      : fetch(`${BASE}/health`).then((r) => r.json()).then((d) => !!d.voice).catch(() => false)
  }
  return status
}

// Toute autre lecture (voix des leçons) interrompt Flo, y compris pendant le chargement de sa phrase.
let current = null
export function stopFlo() {
  const j = current
  current = null
  if (j) { j.cancelled = true; if (!j.playing) j.onEnd?.() }
  if (j?.playing) stopAudio()
}
onSpeak(() => { if (current) { current.cancelled = true; current = null } })

const cache = new Map() // texte → URL de l'audio (mémoire de la page)

/** Fait parler Flo. onStart / onEnd comme speak(). Renvoie une promesse résolue à la fin de la lecture. */
export async function speakFlo(text, { onStart, onEnd, lang = 'en' } = {}) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim().slice(0, MAX)
  if (!clean) return
  stopFlo()
  stopAudio()
  if (typeof window !== 'undefined') window.speechSynthesis?.cancel()
  const job = { cancelled: false, playing: false, onEnd }
  current = job
  const fallback = () => { if (!job.cancelled) speak(clean, { ...FALLBACK, lang, onStart, onEnd: () => { if (current === job) current = null; onEnd?.() } }) }

  if (!(await floVoiceAvailable())) { current = null; return fallback() }
  try {
    const ck = `${lang}|${clean}`
    let url = cache.get(ck)
    if (!url) {
      const r = await fetch(`${BASE}/tts`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lang === 'es' ? { text: clean, lang } : { text: clean }) })
      if (!r.ok) throw new Error(`tts ${r.status}`)
      url = URL.createObjectURL(await r.blob())
      cache.set(ck, url)
      if (cache.size > 60) { const [k, u] = cache.entries().next().value; URL.revokeObjectURL(u); cache.delete(k) }
    }
    if (job.cancelled) return
    job.playing = true
    playUrl(url, {
      rate: FLO_RATE, keepPitch: false,
      onStart,
      onEnd: () => { if (current === job) current = null; onEnd?.() },
      onError: () => { if (current === job) current = null; job.playing = false; fallback() },
    })
  } catch {
    if (current === job) current = null
    if (!job.cancelled) fallback() // lecture refusée ou serveur indisponible : la voix du navigateur prend le relais
  }
}
