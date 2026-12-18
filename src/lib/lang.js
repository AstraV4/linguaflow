// Langues proposées par LinguaFlow. « accents » : voix disponibles (codes utilisés par speak()).
export const LANGS = {
  en: {
    id: 'en', label: 'Anglais', flag: '🇬🇧', the: 'l’anglais', of: 'd’anglais', adj: 'anglaise', native: 'English',
    accents: ['US', 'UK'], defaultAccent: 'US', pronAccent: 'UK', recog: { US: 'en-US', UK: 'en-GB' },
    hello: 'Hello', levelsNote: null,
  },
  es: {
    id: 'es', label: 'Espagnol', flag: '🇪🇸', the: 'l’espagnol', of: 'd’espagnol', adj: 'espagnole', native: 'Español',
    accents: ['ES'], defaultAccent: 'ES', pronAccent: 'ES', recog: { ES: 'es-ES' },
    hello: 'Hola', levelsNote: 'Niveaux B2 à C2 en préparation.',
  },
}
export const LANG_IDS = Object.keys(LANGS)
export const cleanLang = (l) => (LANGS[l] ? l : 'en')
export const accentLabel = (a) => ({ US: 'américain', UK: 'britannique', ES: 'espagnol (Espagne)' }[a] || a)

// Niveau et résultat du test, par langue autre que l'anglais (l'anglais garde les champs historiques).
const LEVELS_BY_LANG = { es: ['A1', 'A2', 'B1'] }
export function cleanLangLevels(v) {
  const out = {}
  for (const [l, ids] of Object.entries(LEVELS_BY_LANG)) {
    const x = v && typeof v === 'object' ? v[l] : null
    out[l] = { level: ids.includes(x?.level) ? x.level : 'A1', detected: ids.includes(x?.detected) ? x.detected : null }
  }
  return out
}
export function mergeLangLevels(stored, incoming) {
  const a = cleanLangLevels(stored), b = cleanLangLevels(incoming), out = {}
  for (const l of Object.keys(a)) out[l] = { level: b[l].level, detected: b[l].detected ?? a[l].detected }
  return out
}
