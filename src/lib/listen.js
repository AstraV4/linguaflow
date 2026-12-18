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
    rec.lang = accent === 'UK' ? 'en-GB' : 'en-US'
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
const NUM = { 0: 'zero', 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten' }
export function words(s) {
  return String(s).toLowerCase()
    .replace(/[’`]/g, "'").replace(/\b(\d+)\b/g, (m) => NUM[m] || m)
    .replace(/\b(don't|dont)\b/g, 'do not').replace(/\bit's\b/g, 'it is').replace(/\bi'm\b/g, 'i am')
    .replace(/[^a-z' ]+/g, ' ').replace(/'/g, '').split(/\s+/).filter(Boolean)
}
/** Proportion des mots attendus retrouvés, dans l'ordre (0 à 1), sur la meilleure transcription. */
export function matchScore(target, alternatives) {
  const want = words(target)
  if (!want.length) return { score: 0, heard: '' }
  let best = { score: 0, heard: alternatives[0] || '', missing: want }
  for (const alt of alternatives) {
    const got = words(alt)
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
