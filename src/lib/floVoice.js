// Voix de Flo : voix ElevenLabs créée pour la mascotte, servie par le Worker du coach (/tts).
// Repli automatique sur la synthèse du navigateur, réglée plus aiguë et enjouée, si la voix n'est pas disponible.
import { speak, onSpeak } from './speech.js'

const BASE = (import.meta.env.VITE_COACH_URL || '').replace(/\/+$/, '')
const FALLBACK = { accent: 'UK', pitch: 1.35, rate: 1.02 }
const MAX = 400

let status = null // Promise<boolean> : la voix de Flo est-elle disponible ?
export function floVoiceAvailable() {
  if (!status) {
    status = !BASE ? Promise.resolve(false)
      : fetch(`${BASE}/health`).then((r) => r.json()).then((d) => !!d.voice).catch(() => false)
  }
  return status
}

/* ---------- Un seul lecteur audio, déverrouillé au premier toucher (exigence d'iOS) ---------- */
let audio = null
// 0,05 s de silence au format WAV, construit à la volée (sert seulement à déverrouiller l'audio).
function silence() {
  const n = 400, b = new DataView(new ArrayBuffer(44 + n))
  const w = (o, s) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)))
  w(0, 'RIFF'); b.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true)
  b.setUint16(22, 1, true); b.setUint32(24, 8000, true); b.setUint32(28, 8000, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true)
  w(36, 'data'); b.setUint32(40, n, true); for (let i = 0; i < n; i++) b.setUint8(44 + i, 128)
  return URL.createObjectURL(new Blob([b.buffer], { type: 'audio/wav' }))
}
function player() {
  if (!audio && typeof Audio !== 'undefined') { audio = new Audio(); audio.preload = 'auto' }
  return audio
}
if (typeof window !== 'undefined') {
  const unlock = () => {
    const a = player()
    if (!a || a.dataset.unlocked) return
    a.dataset.unlocked = '1'
    a.src = silence()
    a.play().catch(() => { delete a.dataset.unlocked })
  }
  window.addEventListener('pointerdown', unlock, { capture: true, passive: true })
  window.addEventListener('keydown', unlock, { capture: true, passive: true })
}

// Toute autre lecture (voix du navigateur) interrompt Flo, et inversement.
let current = null
export function stopFlo() {
  if (current) { current.cancelled = true; current.onEnd?.(); current = null }
  if (audio && !audio.paused) audio.pause()
}
onSpeak(() => { if (current?.playing) stopFlo() })

const cache = new Map() // texte → URL de l'audio (mémoire de la page)

/** Fait parler Flo. onStart / onEnd comme speak(). Renvoie une promesse résolue à la fin de la lecture. */
export async function speakFlo(text, { onStart, onEnd } = {}) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim().slice(0, MAX)
  if (!clean) return
  stopFlo()
  if (typeof window !== 'undefined') window.speechSynthesis?.cancel()
  const job = { cancelled: false, playing: false, onEnd }
  current = job
  const fallback = () => { if (!job.cancelled) speak(clean, { ...FALLBACK, onStart, onEnd: () => { if (current === job) current = null; onEnd?.() } }) }

  if (!(await floVoiceAvailable())) { current = null; return fallback() }
  try {
    let url = cache.get(clean)
    if (!url) {
      const r = await fetch(`${BASE}/tts`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: clean }) })
      if (!r.ok) throw new Error(`tts ${r.status}`)
      url = URL.createObjectURL(await r.blob())
      cache.set(clean, url)
      if (cache.size > 60) { const [k, u] = cache.entries().next().value; URL.revokeObjectURL(u); cache.delete(k) }
    }
    if (job.cancelled) return
    const a = player()
    a.onended = () => { if (current === job) { current = null; onEnd?.() } }
    a.onerror = () => { if (current === job) { current = null; fallback() } }
    a.src = url
    await a.play()
    job.playing = true
    onStart?.()
  } catch {
    if (current === job) current = null
    if (!job.cancelled) fallback() // lecture refusée ou serveur indisponible : la voix du navigateur prend le relais
  }
}
