// Web Speech API : synthèse vocale native du navigateur.
let voicesCache = []
function loadVoices() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return []
  voicesCache = window.speechSynthesis.getVoices()
  return voicesCache
}
if (typeof window !== 'undefined' && window.speechSynthesis) {
  loadVoices()
  window.speechSynthesis.onvoiceschanged = loadVoices
}
export const speechSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window

export function pickVoice(accent) {
  const lang = accent === 'UK' ? 'en-GB' : 'en-US'
  const voices = voicesCache.length ? voicesCache : loadVoices()
  const norm = (v) => v.lang.replace('_', '-')
  const exact = voices.filter((v) => norm(v) === lang)
  const prefer = exact.find((v) => /Google|Natural|Premium|Enhanced|Samantha|Daniel|Serena/i.test(v.name))
  return prefer || exact[0] || voices.find((v) => norm(v).startsWith('en')) || null
}

// Prévient les autres lecteurs (voix de Flo) qu'une lecture commence.
const listeners = new Set()
export const onSpeak = (f) => { listeners.add(f); return () => listeners.delete(f) }

export function speak(text, { accent = 'US', rate = 1, pitch = 1, onStart, onEnd, onBoundary } = {}) {
  if (!speechSupported()) return false
  const s = window.speechSynthesis
  listeners.forEach((f) => f())
  s.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = accent === 'UK' ? 'en-GB' : 'en-US'
  const v = pickVoice(accent)
  if (v) u.voice = v
  u.rate = rate
  u.pitch = pitch
  u.onstart = () => onStart && onStart()
  u.onend = () => onEnd && onEnd()
  u.onerror = () => onEnd && onEnd()
  if (onBoundary) u.onboundary = (e) => onBoundary(e)
  s.speak(u)
  return true
}
export const stopSpeaking = () => speechSupported() && window.speechSynthesis.cancel()
