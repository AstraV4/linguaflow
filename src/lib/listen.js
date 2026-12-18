// Outils audio pour s'entraîner à prononcer :
// - recognize() : reconnaissance vocale du navigateur (Safari, Chrome, Edge) ;
// - createRecorder() : enregistrement du micro pour se réécouter (MediaRecorder).

const SR = () => (typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null)
export const canRecognize = () => !!SR()
export const canRecord = () => typeof window !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof window.MediaRecorder !== 'undefined'

const ERRORS = {
  'not-allowed': 'Micro refusé. Autorisez-le dans les réglages du navigateur pour ce site.',
  'service-not-allowed': 'La reconnaissance vocale est désactivée sur cet appareil (Réglages › Siri et dictée sur iPhone).',
  'audio-capture': 'Aucun micro détecté.',
  network: 'La reconnaissance vocale a besoin d’Internet.',
  'no-speech': 'Je n’ai rien entendu. Rapprochez-vous du micro et réessayez.',
  aborted: '',
}

let current = null
/** Écoute une phrase et renvoie les transcriptions possibles (de la plus probable à la moins probable). */
export function recognize({ accent = 'US', timeout = 7000 } = {}) {
  const Rec = SR()
  if (!Rec) return Promise.reject(Object.assign(new Error('unsupported'), { message: 'Reconnaissance vocale indisponible sur ce navigateur.' }))
  current?.abort?.()
  return new Promise((resolve, reject) => {
    const rec = new Rec()
    current = rec
    rec.lang = { UK: 'en-GB', US: 'en-US', ES: 'es-ES' }[accent] || 'en-US'
    rec.interimResults = false
    rec.continuous = false
    rec.maxAlternatives = 5
    let done = false
    const finish = (fn, v) => { if (done) return; done = true; clearTimeout(t); if (current === rec) current = null; fn(v) }
    const t = setTimeout(() => { try { rec.stop() } catch {} ; finish(reject, Object.assign(new Error('timeout'), { message: ERRORS['no-speech'] })) }, timeout)
    rec.onresult = (e) => {
      const alts = []
      for (const r of e.results) for (let i = 0; i < r.length; i++) alts.push(r[i].transcript)
      finish(resolve, alts)
    }
    rec.onerror = (e) => finish(reject, Object.assign(new Error(e.error), { code: e.error, message: ERRORS[e.error] ?? 'La reconnaissance vocale a échoué. Réessayez.' }))
    rec.onend = () => finish(reject, Object.assign(new Error('no-speech'), { code: 'no-speech', message: ERRORS['no-speech'] }))
    try { rec.start() } catch (err) { finish(reject, Object.assign(err, { message: 'Impossible de démarrer l’écoute. Réessayez.' })) }
  })
}
export const stopRecognizing = () => { try { current?.stop() } catch {} }

// Comparaison souple : minuscules, sans ponctuation, chiffres et contractions courantes tolérés.
// Nombres de 0 à 100 en toutes lettres (la reconnaissance vocale écrit souvent « 20 » pour « veinte »).
const EN_U = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']
const EN_T = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']
// Sans accents écrits : la comparaison les retire de toute façon.
const ES_U = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciseis', 'diecisiete', 'dieciocho', 'diecinueve',
  'veinte', 'veintiuno', 'veintidos', 'veintitres', 'veinticuatro', 'veinticinco', 'veintiseis', 'veintisiete', 'veintiocho', 'veintinueve']
const ES_T = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa']
const NUM = {
  en: (n) => (n < 20 ? EN_U[n] : n === 100 ? 'one hundred' : EN_T[Math.floor(n / 10)] + (n % 10 ? ` ${EN_U[n % 10]}` : '')),
  es: (n) => (n < 30 ? ES_U[n] : n === 100 ? 'cien' : ES_T[Math.floor(n / 10)] + (n % 10 ? ` y ${ES_U[n % 10]}` : '')),
}
export function words(s, lang = 'en') {
  return String(s).toLowerCase()
    // Accents écrits, ¿ ¡ et tildes ignorés : on compare les mots, pas l'orthographe.
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[’`]/g, "'").replace(/\b(\d{1,3})\b/g, (m) => (+m <= 100 && NUM[lang] ? NUM[lang](+m) : m))
    .replace(/\b(don't|dont)\b/g, 'do not').replace(/\bit's\b/g, 'it is').replace(/\bi'm\b/g, 'i am')
    .replace(/[^a-z' ]+/g, ' ').replace(/'/g, '').split(/\s+/).filter(Boolean)
}
/** Proportion des mots attendus retrouvés, dans l'ordre (0 à 1), sur la meilleure transcription. */
export function matchScore(target, alternatives, lang = 'en') {
  const want = words(target, lang)
  if (!want.length) return { score: 0, heard: '' }
  let best = { score: 0, heard: alternatives[0] || '', missing: want }
  for (const alt of alternatives) {
    const got = words(alt, lang)
    let j = 0
    const found = new Array(want.length).fill(false)
    for (let i = 0; i < want.length; i++) {
      const k = got.indexOf(want[i], j)
      if (k !== -1) { found[i] = true; j = k + 1 }
    }
    const score = found.filter(Boolean).length / want.length
    if (score > best.score) best = { score, heard: alt, missing: want.filter((_, i) => !found[i]) }
  }
  return best
}

/** Enregistreur : start() → stop() renvoie une URL audio à réécouter. */
export function createRecorder() {
  let rec = null, stream = null, chunks = []
  return {
    async start() {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
      chunks = []
      rec = new MediaRecorder(stream)
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data)
      rec.start()
    },
    stop() {
      return new Promise((resolve) => {
        if (!rec || rec.state === 'inactive') { resolve(null); return }
        rec.onstop = () => {
          stream?.getTracks().forEach((t) => t.stop()) // libère le micro (pastille iPhone éteinte)
          resolve(chunks.length ? URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || 'audio/mp4' })) : null)
        }
        rec.stop()
      })
    },
    cancel() { try { rec?.state !== 'inactive' && rec?.stop() } catch {} ; stream?.getTracks().forEach((t) => t.stop()) },
  }
}
