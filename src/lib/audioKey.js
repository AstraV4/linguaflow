// Voix pré-enregistrées (Kokoro, open source) : une clé unique par voix et par texte,
// calculée à l'identique par le site (lecture) et par le générateur (scripts/audio).
export const VOICES = {
  UK: { f: 'bf_emma', f2: 'bf_isabella', m: 'bm_george', m2: 'bm_lewis' },
  US: { f: 'af_heart', f2: 'af_bella', m: 'am_michael', m2: 'am_fenrir' },
  ES: { f: 'ef_dora', f2: 'ef_dora', m: 'em_alex', m2: 'em_santa' },
}
export const LANG = { UK: 'en-gb', US: 'en-us', ES: 'es' }
export const cleanText = (t) => String(t ?? '').replace(/\s+/g, ' ').trim()
export const voiceFor = (accent, role = 'f') => {
  const set = VOICES[accent] || VOICES.US
  return set[role] || set.f
}
// Hachage cyrb53 (rapide, sans dépendance) → 14 caractères hexadécimaux.
function cyrb53(str, seed = 0) {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0')
}
export const audioKey = (text, accent = 'US', role = 'f') => cyrb53(`${voiceFor(accent, role)}|${cleanText(text)}`)
