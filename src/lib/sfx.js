// Sons et vibrations des séances : petites notes synthétisées (Web Audio), aucun fichier ni son existant.
// La vibration n'existe que sur les navigateurs qui la proposent (Android) ; ailleurs elle est simplement ignorée.
let enabled = true
let ctx = null
export const setSfxEnabled = (v) => { enabled = v !== false }
export const sfxEnabled = () => enabled

function audio() {
  if (typeof window === 'undefined') return null
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  if (!ctx) ctx = new AC()
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  return ctx
}
function tone(ac, freq, start, dur, { type = 'sine', gain = 0.12 } = {}) {
  const o = ac.createOscillator(), g = ac.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, ac.currentTime + start)
  g.gain.setValueAtTime(0.0001, ac.currentTime + start)
  g.gain.exponentialRampToValueAtTime(gain, ac.currentTime + start + 0.015)
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur)
  o.connect(g).connect(ac.destination)
  o.start(ac.currentTime + start)
  o.stop(ac.currentTime + start + dur + 0.02)
}
// Notes (Hz) : do5 = 523, mi5 = 659, sol5 = 784, do6 = 1047.
const SOUNDS = {
  right: (ac) => { tone(ac, 659, 0, 0.12); tone(ac, 988, 0.09, 0.2) },
  wrong: (ac) => { tone(ac, 220, 0, 0.16, { type: 'triangle', gain: 0.1 }); tone(ac, 185, 0.13, 0.22, { type: 'triangle', gain: 0.1 }) },
  match: (ac) => tone(ac, 784, 0, 0.09, { gain: 0.08 }),
  done: (ac) => { [523, 659, 784, 1047].forEach((f, i) => tone(ac, f, i * 0.11, 0.24)) },
  reward: (ac) => { [784, 1047, 1319].forEach((f, i) => tone(ac, f, i * 0.08, 0.18, { gain: 0.1 })) },
}
const BUZZ = { right: 25, wrong: [60, 40, 60], done: [30, 50, 30, 50, 80], reward: [20, 30, 20], match: 10 }

/** Joue un son (right | wrong | match | done | reward) et fait vibrer si possible. */
export function sfx(kind) {
  if (!enabled) return
  try { const ac = audio(); if (ac && SOUNDS[kind]) SOUNDS[kind](ac) } catch {}
  try { if (navigator.vibrate && BUZZ[kind]) navigator.vibrate(BUZZ[kind]) } catch {}
}
