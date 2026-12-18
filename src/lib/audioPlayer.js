// Lecteur audio unique du site (voix enregistrées et voix de Flo).
// iOS n'autorise la lecture qu'après un geste de l'utilisateur : le lecteur est « déverrouillé »
// au premier toucher, puis peut jouer les sons demandés ensuite (même après un chargement).
let el = null
function player() {
  if (!el && typeof Audio !== 'undefined') { el = new Audio(); el.preload = 'auto' }
  return el
}
// 0,05 s de silence au format WAV, construit à la volée (sert seulement à déverrouiller l'audio).
function silence() {
  const n = 400, b = new DataView(new ArrayBuffer(44 + n))
  const w = (o, s) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)))
  w(0, 'RIFF'); b.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true)
  b.setUint16(22, 1, true); b.setUint32(24, 8000, true); b.setUint32(28, 8000, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true)
  w(36, 'data'); b.setUint32(40, n, true); for (let i = 0; i < n; i++) b.setUint8(44 + i, 128)
  return URL.createObjectURL(new Blob([b.buffer], { type: 'audio/wav' }))
}
if (typeof window !== 'undefined') {
  const unlock = () => {
    const a = player()
    if (!a || a.dataset.unlocked || job) return
    a.dataset.unlocked = '1'
    a.src = silence()
    a.play().catch(() => { delete a.dataset.unlocked })
  }
  window.addEventListener('pointerdown', unlock, { capture: true, passive: true })
  window.addEventListener('keydown', unlock, { capture: true, passive: true })
}

let job = null
/** Arrête la lecture en cours (sa fonction onEnd est appelée). */
export function stopAudio() {
  const j = job
  job = null
  if (el && !el.paused) el.pause()
  if (j) { cancelAnimationFrame(j.raf); j.onEnd?.() }
}
export const audioPlaying = () => !!job

/**
 * Joue un fichier audio. rate : vitesse (la hauteur de la voix est conservée, sauf keepPitch: false :
 * la voix devient alors plus grave quand rate < 1).
 * onProgress(fraction) est appelé à chaque image pendant la lecture (surlignage mot à mot).
 * onError est appelé si le fichier ne peut pas être lu (repli possible).
 */
export function playUrl(url, { rate = 1, keepPitch = true, onStart, onEnd, onError, onProgress } = {}) {
  stopAudio()
  const a = player()
  if (!a) { onError?.(); return }
  const me = { onEnd, raf: 0 }
  job = me
  a.onended = () => { if (job === me) { job = null; cancelAnimationFrame(me.raf); onEnd?.() } }
  a.onerror = () => { if (job === me) { job = null; cancelAnimationFrame(me.raf); onError ? onError() : onEnd?.() } }
  a.src = url
  a.preservesPitch = keepPitch
  if ('webkitPreservesPitch' in a) a.webkitPreservesPitch = keepPitch
  if ('mozPreservesPitch' in a) a.mozPreservesPitch = keepPitch
  a.playbackRate = Math.min(2, Math.max(0.5, rate))
  a.play().then(() => {
    if (job !== me) return
    onStart?.()
    if (onProgress) {
      const tick = () => { if (job !== me) return; if (a.duration) onProgress(a.currentTime / a.duration); me.raf = requestAnimationFrame(tick) }
      me.raf = requestAnimationFrame(tick)
    }
  }).catch(() => { if (job === me) { job = null; onError ? onError() : onEnd?.() } })
}
