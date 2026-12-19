// Quêtes du jour : 3 objectifs tirés chaque jour (même tirage sur tous les appareils), récompensés en étoiles.
// Compteurs du jour : séances, séances parfaites, meilleure série de bonnes réponses, écoutes réussies, phrases dites, révisions.
import { dayKey } from './days.js'

export const QUEST_POOL = [
  { id: 'xp', metric: 'xp', icon: '⚡', label: (g) => `Gagner ${g} XP`, goal: (ctx) => ctx.dailyGoal, stars: 3, fixed: true },
  { id: 'sessions-2', metric: 'sessions', icon: '📘', label: () => 'Terminer 2 séances du parcours', goal: () => 2, stars: 3 },
  { id: 'sessions-3', metric: 'sessions', icon: '📚', label: () => 'Terminer 3 séances du parcours', goal: () => 3, stars: 5 },
  { id: 'perfect', metric: 'perfect', icon: '💯', label: () => 'Réussir une séance sans faute', goal: () => 1, stars: 4 },
  { id: 'combo-10', metric: 'combo', icon: '🔥', label: () => '10 bonnes réponses d’affilée', goal: () => 10, stars: 3 },
  { id: 'combo-15', metric: 'combo', icon: '☄️', label: () => '15 bonnes réponses d’affilée', goal: () => 15, stars: 5 },
  { id: 'listen', metric: 'listen', icon: '🎧', label: () => 'Réussir 5 exercices d’écoute', goal: () => 5, stars: 3 },
  { id: 'speak', metric: 'speak', icon: '🎙️', label: () => 'Prononcer 3 phrases', goal: () => 3, stars: 3 },
  { id: 'review', metric: 'review', icon: '🧠', label: () => 'Faire 5 révisions', goal: () => 5, stars: 3 },
]
export const METRICS = ['sessions', 'perfect', 'combo', 'listen', 'speak', 'review']
export const CHEST_STARS = 5 // bonus quand les 3 quêtes sont récupérées
const MAX_METRICS = { combo: true } // ces compteurs gardent le meilleur score du jour (et non une somme)

function seeded(str) {
  let h = 2166136261
  for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296 }
}
/** Les 3 quêtes du jour : XP du jour + 2 autres tirées au sort (une seule par type de compteur). */
export function questsFor(day) {
  const r = seeded(`quests-${day}`)
  const others = QUEST_POOL.filter((q) => !q.fixed).sort(() => r() - 0.5)
  const picked = [QUEST_POOL[0]]
  for (const q of others) { if (picked.length >= 3) break; if (!picked.some((p) => p.metric === q.metric)) picked.push(q) }
  return picked
}

export const emptyQuests = (day = dayKey()) => ({ day, counts: {}, claimed: [] })
const DATE = /^\d{4}-\d{2}-\d{2}$/
export function cleanQuests(q) {
  if (!q || typeof q !== 'object' || !DATE.test(q.day)) return emptyQuests('2000-01-01')
  const counts = {}
  for (const m of METRICS) { const v = q.counts?.[m]; if (Number.isFinite(+v) && +v > 0) counts[m] = Math.min(10000, Math.floor(+v)) }
  const ids = new Set(QUEST_POOL.map((x) => x.id).concat('chest'))
  return { day: q.day, counts, claimed: [...new Set((Array.isArray(q.claimed) ? q.claimed : []).filter((x) => ids.has(x)))].sort() }
}
/** Fusion entre appareils : la journée la plus récente l'emporte ; même jour : meilleurs compteurs, récompenses réunies. */
export function mergeQuests(a, b) {
  const x = cleanQuests(a), y = cleanQuests(b)
  if (x.day !== y.day) return x.day > y.day ? x : y
  const counts = {}
  for (const m of METRICS) { const v = Math.max(x.counts[m] || 0, y.counts[m] || 0); if (v) counts[m] = v }
  return cleanQuests({ day: x.day, counts, claimed: [...x.claimed, ...y.claimed] })
}
/** Ajoute à un compteur du jour (repart de zéro si la date a changé). */
export function bump(q, metric, n = 1, day = dayKey()) {
  const cur = cleanQuests(q).day === day ? cleanQuests(q) : emptyQuests(day)
  const v = MAX_METRICS[metric] ? Math.max(cur.counts[metric] || 0, n) : (cur.counts[metric] || 0) + n
  return cleanQuests({ ...cur, counts: { ...cur.counts, [metric]: v } })
}

/** État des quêtes du jour pour l'affichage. ctx : { todayXp, dailyGoal } */
export function questState(q, ctx, day = dayKey()) {
  const cur = cleanQuests(q).day === day ? cleanQuests(q) : emptyQuests(day)
  const list = questsFor(day).map((t) => {
    const goal = t.goal(ctx)
    const value = Math.min(goal, t.metric === 'xp' ? ctx.todayXp : cur.counts[t.metric] || 0)
    return { id: t.id, icon: t.icon, label: t.label(goal), goal, value, stars: t.stars, done: value >= goal, claimed: cur.claimed.includes(t.id) }
  })
  const allClaimed = list.every((x) => x.claimed)
  return { day, list, chest: { ready: allClaimed && !cur.claimed.includes('chest'), claimed: cur.claimed.includes('chest'), stars: CHEST_STARS } }
}
export function claim(q, id, day = dayKey()) {
  const cur = cleanQuests(q).day === day ? cleanQuests(q) : emptyQuests(day)
  return cleanQuests({ ...cur, claimed: [...cur.claimed, id] })
}
