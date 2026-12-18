// Mode révision : répétition espacée des erreurs (quiz de leçons, flashcards « À revoir », quiz express).
// Une entrée : clé → [boîte, date due AAAA-MM-JJ, horodatage en secondes].
// Boîte 0 : erreur, revient le lendemain. Bonne réponse le jour prévu : boîte 1 (J+3), puis 2 (J+7),
// puis 3 = maîtrisé (trois bonnes réponses d'affilée). Une erreur renvoie en boîte 0.
import { dayKey } from './days.js'

export const MASTERED = 3
export const INTERVALS = [1, 3, 7] // jours avant la prochaine révision, selon la boîte atteinte
export const MAX_REVIEW = 400

export const slug = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)
export const keys = {
  lesson: (lessonId, i) => `L:${lessonId}:${i}`,
  // Anglais : « F:A1:… » (format historique) ; autres langues : « F:esA1:… ».
  card: (level, en, lang = 'en') => `F:${lang === 'en' ? '' : lang}${level}:${slug(en)}`,
  quiz: (level, q, lang = 'en') => `Q:${lang === 'en' ? '' : lang}${level}:${slug(q)}`,
  pron: (lessonId, i) => `P:${lessonId}:${i}`,
  dialogue: (dialogueId, i) => `D:${dialogueId}:${i}`,
}

const KEY = /^[LFQPD]:[A-Za-z0-9:-]{3,100}$/
const DATE = /^\d{4}-\d{2}-\d{2}$/
export const addDays = (n, from = new Date()) => dayKey(new Date(from.getFullYear(), from.getMonth(), from.getDate() + n))
const now = () => Math.floor(Date.now() / 1000)

export function cleanReview(r) {
  if (!r || typeof r !== 'object' || Array.isArray(r)) return {}
  const ok = Object.entries(r).filter(([k, v]) => KEY.test(k) && Array.isArray(v) && v.length === 3
    && Number.isInteger(v[0]) && v[0] >= 0 && v[0] <= MASTERED && DATE.test(v[1]) && Number.isInteger(v[2]) && v[2] >= 0)
  // Au-delà de la limite, on oublie d'abord les éléments maîtrisés les plus anciens.
  ok.sort((a, b) => (a[1][0] === MASTERED) - (b[1][0] === MASTERED) || b[1][2] - a[1][2])
  return Object.fromEntries(ok.slice(0, MAX_REVIEW).sort(([a], [b]) => (a < b ? -1 : 1)))
}
// Deux appareils : pour chaque élément, la réponse la plus récente l'emporte.
export function mergeReview(a, b) {
  const out = { ...cleanReview(a) }
  for (const [k, v] of Object.entries(cleanReview(b))) if (!out[k] || v[2] > out[k][2]) out[k] = v
  return cleanReview(out)
}

export const mistake = (r, key) => cleanReview({ ...r, [key]: [0, addDays(1), now()] })
export function grade(r, key, correct) {
  const cur = r[key]
  if (!cur) return r
  if (!correct) return mistake(r, key)
  const box = cur[0] + 1
  return cleanReview({ ...r, [key]: [box, box >= MASTERED ? cur[1] : addDays(INTERVALS[box]), now()] })
}

export function reviewStats(r, today = dayKey()) {
  let due = 0, later = 0, mastered = 0, next = null
  for (const [box, d] of Object.values(r || {})) {
    if (box >= MASTERED) mastered++
    else if (d <= today) due++
    else { later++; if (!next || d < next) next = d }
  }
  return { due, later, mastered, next }
}
export const dueKeys = (r, today = dayKey()) => Object.entries(r || {})
  .filter(([, [box, d]]) => box < MASTERED && d <= today).sort((a, b) => (a[1][1] < b[1][1] ? -1 : 1)).map(([k]) => k)
export const pendingKeys = (r) => Object.entries(r || {})
  .filter(([, [box]]) => box < MASTERED).sort((a, b) => (a[1][1] < b[1][1] ? -1 : 1)).map(([k]) => k)
