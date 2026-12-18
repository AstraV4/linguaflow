// Lecture de l'anglais : voix enregistrées (Kokoro) si disponibles, sinon synthèse vocale du navigateur.
import { audioKey, cleanText } from './audioKey.js'
import { playUrl, stopAudio } from './audioPlayer.js'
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

// Langue étudiée en cours (réglée par le store) : l'espagnol impose les voix espagnoles.
let speechLang = 'en'
export const setSpeechLang = (l) => { speechLang = l === 'es' ? 'es' : 'en' }
export const getSpeechLang = () => speechLang
const BCP = { UK: 'en-GB', US: 'en-US', ES: 'es-ES' }

export function pickVoice(accent) {
  const lang = BCP[accent] || 'en-US'
  const voices = voicesCache.length ? voicesCache : loadVoices()
  const norm = (v) => v.lang.replace('_', '-')
  const exact = voices.filter((v) => norm(v) === lang)
  const prefer = exact.find((v) => /Google|Natural|Premium|Enhanced|Samantha|Daniel|Serena|Mónica|Monica|Jorge/i.test(v.name))
  return prefer || exact[0] || voices.find((v) => norm(v).startsWith(lang.slice(0, 2))) || null
}

// Prévient les autres lecteurs (voix de Flo) qu'une lecture commence.
const listeners = new Set()
export const onSpeak = (f) => { listeners.add(f); return () => listeners.delete(f) }

/* ---------- Voix enregistrées (Kokoro) : utilisées dès qu'un enregistrement existe ---------- */
const GENERATED_RATE = 0.95 // vitesse à laquelle les enregistrements ont été produits
let recorded = null // Set des clés disponibles
if (typeof window !== 'undefined') {
  fetch(`${import.meta.env.BASE_URL || './'}audio/manifest.json`)
    .then((r) => (r.ok ? r.json() : [])).then((keys) => { recorded = new Set(keys) }).catch(() => { recorded = new Set() })
}
export const hasRecording = (text, accent = 'US', voice = 'f') => !!recorded?.has(audioKey(text, accent, voice))

function browserSpeak(text, { accent = 'US', rate = 1, pitch = 1, onStart, onEnd, onBoundary } = {}) {
  if (!speechSupported()) { onEnd && onEnd(); return false }
  const s = window.speechSynthesis
  s.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = BCP[accent] || 'en-US'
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

/**
 * Lit un texte en anglais. voice : 'f' (voix principale), 'f2', 'm', 'm2' (personnages des dialogues).
 * Utilise l'enregistrement naturel s'il existe, sinon la synthèse vocale du navigateur.
 */
export function speak(text, { accent: wanted = 'US', lang = speechLang, rate = 1, pitch = 1, voice = 'f', recorded: useRecording = true, onStart, onEnd, onBoundary } = {}) {
  if (typeof window === 'undefined') return false
  // En espagnol, toujours la voix espagnole ; en anglais, l'accent demandé (US par défaut).
  const accent = lang === 'es' ? 'ES' : wanted === 'ES' ? 'US' : wanted
  listeners.forEach((f) => f())
  stopAudio()
  if (speechSupported()) window.speechSynthesis.cancel()
  const key = audioKey(text, accent, voice)
  const viaRecording = useRecording && !!recorded?.has(key)
  // Signal utilisé par les tests (vérifie que chaque texte lu a bien son enregistrement).
  window.dispatchEvent(new CustomEvent('lf:spoken', { detail: { text: cleanText(text), accent, voice, via: viaRecording ? 'recording' : useRecording ? 'browser' : 'flo-fallback' } }))
  if (viaRecording) {
    const clean = cleanText(text)
    // Surlignage mot à mot approché : position dans le texte proportionnelle au temps écoulé.
    const onProgress = onBoundary ? (f) => onBoundary({ name: 'word', charIndex: Math.floor(Math.min(.999, f) * clean.length) }) : undefined
    playUrl(`${import.meta.env.BASE_URL || './'}audio/${key}.mp3`, {
      rate: rate / GENERATED_RATE, onStart, onEnd, onProgress,
      onError: () => browserSpeak(text, { accent, rate, pitch, onStart, onEnd, onBoundary }),
    })
    return true
  }
  return browserSpeak(text, { accent, rate, pitch, onStart, onEnd, onBoundary })
}
export const stopSpeaking = () => { stopAudio(); if (speechSupported()) window.speechSynthesis.cancel() }
