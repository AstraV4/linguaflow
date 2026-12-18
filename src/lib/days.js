// XP par jour (date locale AAAA-MM-JJ) : sert à la série quotidienne et au graphique des 7 jours.
export const KEEP_DAYS = 60
export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const DATE = /^\d{4}-\d{2}-\d{2}$/

export function cleanDays(days) {
  if (!days || typeof days !== 'object') return {}
  return Object.fromEntries(Object.entries(days)
    .filter(([k, v]) => DATE.test(k) && Number.isFinite(+v) && +v > 0)
    .map(([k, v]) => [k, Math.min(100000, Math.floor(+v))])
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .slice(0, KEEP_DAYS))
}
// Deux appareils : pour chaque jour on garde la valeur la plus haute (jamais de recul).
export function mergeDays(a, b) {
  const out = { ...cleanDays(a) }
  for (const [k, v] of Object.entries(cleanDays(b))) out[k] = Math.max(out[k] || 0, v)
  return cleanDays(out)
}
// 7 derniers jours, du plus ancien à aujourd'hui.
export function lastWeek(days, now = new Date()) {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i))
    return { key: dayKey(d), date: d, xp: days?.[dayKey(d)] || 0 }
  })
}
// Série : jours consécutifs avec des XP, jusqu'à aujourd'hui (ou hier si rien encore aujourd'hui).
export function streakOf(days, now = new Date()) {
  let n = 0
  let d = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  if (!days?.[dayKey(d)]) d.setDate(d.getDate() - 1)
  while (days?.[dayKey(d)]) { n++; d.setDate(d.getDate() - 1) }
  return n
}

// Leçons terminées : identifiants « A1-titre-de-la-lecon », union entre appareils.
const LESSON_ID = /^[ABC][12]-[a-z0-9-]{1,60}$/
export function cleanLessons(list) {
  if (!Array.isArray(list)) return []
  return [...new Set(list.filter((x) => typeof x === 'string' && LESSON_ID.test(x)))].sort().slice(0, 300)
}
export const mergeLessons = (a, b) => cleanLessons([...cleanLessons(a), ...cleanLessons(b)])

// Listes d'identifiants terminés (prononciation, dialogues, badges vus) : union entre appareils.
const IDS = { pron: /^[a-z0-9-]{2,40}$/, dialogue: /^[a-z0-9-]{2,40}$/, badge: /^[a-z0-9-]{2,40}$/ }
export function cleanIds(list, kind) {
  if (!Array.isArray(list)) return []
  return [...new Set(list.filter((x) => typeof x === 'string' && IDS[kind].test(x)))].sort().slice(0, 200)
}
export const mergeIds = (a, b, kind) => cleanIds([...cleanIds(a, kind), ...cleanIds(b, kind)], kind)
