// Niveau de joueur et badges, calculés à partir de la progression (donc synchronisés avec le compte).
// Un badge obtenu reste acquis : la liste des badges déjà vus (badgesSeen) est enregistrée.
import { streakOf, dayKey } from './days.js'
import { reviewStats } from './review.js'
import { content, ALL_LANGS } from '../data/index.js'

/* ---------- Niveau de joueur ---------- */
// XP total pour atteindre le niveau n : 20 × (n−1) × n → niveau 2 à 40 XP, 5 à 400, 10 à 1 800, 20 à 7 600.
export const xpForLevel = (n) => 20 * (n - 1) * n
export const TITLES = [
  [1, 'Renardeau', '🦊'], [3, 'Explorateur', '🧭'], [5, 'Voyageur', '🎒'], [8, 'Aventurier', '🗺️'],
  [12, 'Expert', '🎓'], [16, 'Maître', '🏅'], [20, 'Légende', '👑'],
]
export function playerLevel(xp) {
  let n = 1
  while (xp >= xpForLevel(n + 1) && n < 99) n++
  const [, title, icon] = [...TITLES].reverse().find(([min]) => n >= min)
  const from = xpForLevel(n), to = xpForLevel(n + 1)
  return { n, title, icon, from, to, into: xp - from, need: to - from, pct: Math.min(1, (xp - from) / (to - from)) }
}

/* ---------- Badges ---------- */
// Toutes langues confondues : un niveau bouclé, et la meilleure progression (en %) d'une langue.
const levelComplete = (done) => ALL_LANGS.some((lg) => Object.values(content(lg).COURSE).some((ls) => ls.length && ls.every((l) => done.includes(l.id))))
const bestPct = (done, pick) => Math.max(0, ...ALL_LANGS.map((lg) => {
  const ids = pick(content(lg))
  return ids.length ? Math.floor((100 * ids.filter((id) => done.includes(id)).length) / ids.length) : 0
}))
const lv = (detected) => ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].indexOf(detected)

// value(s) : progression actuelle ; goal : objectif. Catégorie pour regrouper l'affichage.
export const BADGES = [
  { id: 'premiers-pas', cat: 'Débuts', icon: '👣', name: 'Premiers pas', desc: 'Gagner tes premiers XP', goal: 1, value: (s) => s.xp },
  { id: 'boussole', cat: 'Débuts', icon: '🧭', name: 'Boussole', desc: 'Passer le test de niveau', goal: 1, value: (s) => (s.detected ? 1 : 0) },
  { id: 'objectif-jour', cat: 'Régularité', icon: '🎯', name: 'Objectif atteint', desc: 'Gagner 50 XP dans la journée', goal: 50, value: (s) => s.today },
  { id: 'serie-3', cat: 'Régularité', icon: '🔥', name: 'Ça chauffe', desc: '3 jours de série', goal: 3, value: (s) => s.streak },
  { id: 'serie-7', cat: 'Régularité', icon: '🔥', name: 'Semaine en feu', desc: '7 jours de série', goal: 7, value: (s) => s.streak },
  { id: 'serie-30', cat: 'Régularité', icon: '☄️', name: 'Inarrêtable', desc: '30 jours de série', goal: 30, value: (s) => s.streak },
  { id: 'xp-100', cat: 'XP', icon: '⚡', name: 'Éclair', desc: 'Atteindre 100 XP', goal: 100, value: (s) => s.xp },
  { id: 'xp-1000', cat: 'XP', icon: '💎', name: 'Diamant', desc: 'Atteindre 1 000 XP', goal: 1000, value: (s) => s.xp },
  { id: 'xp-5000', cat: 'XP', icon: '🌟', name: 'Étoile', desc: 'Atteindre 5 000 XP', goal: 5000, value: (s) => s.xp },
  { id: 'lecon-1', cat: 'Cours', icon: '📘', name: 'Bon élève', desc: 'Valider une leçon', goal: 1, value: (s) => s.lessons },
  { id: 'lecon-10', cat: 'Cours', icon: '📚', name: 'Studieux', desc: 'Valider 10 leçons', goal: 10, value: (s) => s.lessons },
  { id: 'niveau-complet', cat: 'Cours', icon: '🏆', name: 'Niveau bouclé', desc: 'Valider les 8 leçons d’un niveau', goal: 1, value: (s) => (s.levelComplete ? 1 : 0) },
  { id: 'lecons-toutes', cat: 'Cours', icon: '🎓', name: 'Diplômé', desc: 'Valider toutes les leçons d’une langue', goal: 100, unitPct: true, value: (s) => s.coursePct },
  { id: 'pron-1', cat: 'Prononciation', icon: '🎧', name: 'Oreille fine', desc: 'Valider une leçon de prononciation', goal: 1, value: (s) => s.pron },
  { id: 'pron-toutes', cat: 'Prononciation', icon: '🎙️', name: 'Accent maîtrisé', desc: 'Valider toutes les leçons de prononciation d’une langue', goal: 100, unitPct: true, value: (s) => s.pronPct },
  { id: 'dialogue-1', cat: 'Dialogues', icon: '💬', name: 'Bavard', desc: 'Comprendre un dialogue', goal: 1, value: (s) => s.dialogues },
  { id: 'dialogue-tous', cat: 'Dialogues', icon: '🗣️', name: 'Globe-trotter', desc: 'Comprendre tous les dialogues d’une langue', goal: 100, unitPct: true, value: (s) => s.dialoguePct },
  { id: 'cartes-8', cat: 'Entraînement', icon: '🃏', name: 'Collectionneur', desc: 'Maîtriser 8 flashcards', goal: 8, value: (s) => s.learned },
  { id: 'cartes-50', cat: 'Entraînement', icon: '🗂️', name: 'Lexicographe', desc: 'Maîtriser 50 flashcards', goal: 50, value: (s) => s.learned },
  { id: 'quiz-serie-3', cat: 'Entraînement', icon: '✨', name: 'En feu', desc: '3 bonnes réponses d’affilée au quiz', goal: 3, value: (s) => s.bestStreak },
  { id: 'quiz-serie-10', cat: 'Entraînement', icon: '🎯', name: 'Sans faute', desc: '10 bonnes réponses d’affilée au quiz', goal: 10, value: (s) => s.bestStreak },
  { id: 'revision-1', cat: 'Révision', icon: '🧠', name: 'Mémoire', desc: 'Maîtriser un élément en révision', goal: 1, value: (s) => s.mastered },
  { id: 'revision-25', cat: 'Révision', icon: '🧠', name: 'Mémoire d’éléphant', desc: 'Maîtriser 25 éléments en révision', goal: 25, value: (s) => s.mastered },
  { id: 'sommet', cat: 'Débuts', icon: '⛰️', name: 'Sommet', desc: 'Être placé au niveau C1 ou C2', goal: 1, value: (s) => (lv(s.detected) >= 4 ? 1 : 0) },
]

const bestDetected = (p) => [p.detected, p.detectedEn, ...Object.values(p.langLevels || {}).map((x) => x?.detected)]
  .filter((d) => lv(d) >= 0).sort((a, b) => lv(b) - lv(a))[0] || null
export function statsOf(p) {
  const days = p.days || {}
  return {
    // Test de niveau passé dans n'importe quelle langue : on retient le meilleur résultat.
    xp: p.xp || 0, detected: bestDetected(p), learned: p.learned || 0, bestStreak: p.bestStreak || 0,
    today: days[dayKey()] || 0, streak: streakOf(days),
    lessons: (p.lessonsDone || []).length, levelComplete: levelComplete(p.lessonsDone || []),
    pron: (p.pronDone || []).length, dialogues: (p.dialoguesDone || []).length,
    coursePct: bestPct(p.lessonsDone || [], (C) => Object.values(C.COURSE).flat().map((l) => l.id)),
    pronPct: bestPct(p.pronDone || [], (C) => C.PRON_LESSONS.map((l) => l.id)),
    dialoguePct: bestPct(p.dialoguesDone || [], (C) => C.DIALOGUES.map((d) => d.id)),
    mastered: reviewStats(p.review || {}).mastered,
  }
}
/** Liste des badges avec leur état : earned (obtenu maintenant ou déjà vu), progression 0 à 1. */
export function badgeList(p) {
  const s = statsOf(p)
  const seen = new Set(p.badgesSeen || [])
  return BADGES.map((b) => {
    const v = Math.max(0, b.value(s))
    const earned = v >= b.goal || seen.has(b.id)
    return { ...b, v: Math.min(v, b.goal), earned, pct: earned ? 1 : Math.min(1, v / b.goal) }
  })
}
