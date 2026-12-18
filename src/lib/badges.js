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

// Fiche de chaque badge : comment l'obtenir, une astuce, et où aller pour le gagner.
// go : 'placement' (test de niveau), 'mode:…' (exercice du labo) ou identifiant d'une section du site.
export const BADGE_HELP = {
  'premiers-pas': { how: 'Gagne n’importe quel XP : une flashcard, une question de quiz ou une leçon suffit.', tip: 'Le plus simple : une flashcard du labo.', go: ['Faire une flashcard', 'mode:cards'] },
  boussole: { how: 'Passe le test de niveau (5 questions adaptatives), dans n’importe quelle langue.', tip: 'Il dure environ une minute et règle ton parcours.', go: ['Passer le test', 'placement'] },
  'objectif-jour': { how: 'Gagne 50 XP dans la même journée.', tip: 'Une leçon complète rapporte vite des XP, et chaque bonne réponse au quiz aussi.', go: ['Ouvrir les cours', 'cours'] },
  'serie-3': { how: 'Gagne au moins 1 XP trois jours de suite.', tip: 'Active le rappel quotidien pour ne pas casser ta série.', go: ['Régler le rappel', 'rappel'] },
  'serie-7': { how: 'Gagne au moins 1 XP sept jours de suite.', tip: 'Quelques minutes par jour suffisent : la régularité compte plus que la durée.', go: ['Régler le rappel', 'rappel'] },
  'serie-30': { how: 'Gagne au moins 1 XP trente jours de suite.', tip: 'Fais tes révisions du jour : c’est rapide et ça compte pour la série.', go: ['Mes révisions', 'mode:review'] },
  'xp-100': { how: 'Atteins 100 XP au total.', tip: 'Le quiz express et les leçons sont les plus rentables.', go: ['Faire un quiz', 'mode:quiz'] },
  'xp-1000': { how: 'Atteins 1 000 XP au total.', tip: 'Varie les exercices : leçons, dialogues, coach IA et duels rapportent tous des XP.', go: ['Ouvrir les cours', 'cours'] },
  'xp-5000': { how: 'Atteins 5 000 XP au total.', tip: 'Un objectif au long cours : garde ta série et défie tes amis.', go: ['Mes amis', 'amis'] },
  'lecon-1': { how: 'Termine une leçon : au moins 2 bonnes réponses sur 3 à son petit quiz final.', tip: 'Commence par la première leçon de ton niveau.', go: ['Ouvrir les cours', 'cours'] },
  'lecon-10': { how: 'Termine 10 leçons, toutes langues confondues.', tip: 'Une leçon prend environ 5 minutes.', go: ['Ouvrir les cours', 'cours'] },
  'niveau-complet': { how: 'Termine les 8 leçons d’un même niveau (grammaire, vocabulaire et expressions).', tip: 'Ta progression par niveau s’affiche en haut de la liste des leçons.', go: ['Ouvrir les cours', 'cours'] },
  'lecons-toutes': { how: 'Termine toutes les leçons d’une langue, du A1 au C2.', tip: 'Le pourcentage montre ton avancée dans la langue la plus avancée.', go: ['Ouvrir les cours', 'cours'] },
  'pron-1': { how: 'Valide une leçon de prononciation : écoute, test d’oreille, puis parle.', tip: 'Autorise le micro pour que Flo puisse t’écouter.', go: ['Prononciation', 'prononciation'] },
  'pron-toutes': { how: 'Valide toutes les leçons de prononciation d’une langue.', tip: 'Le mode lent aide beaucoup pour les sons difficiles.', go: ['Prononciation', 'prononciation'] },
  'dialogue-1': { how: 'Écoute un dialogue et réponds juste aux questions de compréhension.', tip: 'Tu peux afficher la traduction réplique par réplique.', go: ['Les dialogues', 'dialogues'] },
  'dialogue-tous': { how: 'Comprends tous les dialogues d’une langue.', tip: 'Rejoue ensuite chaque scène avec le coach IA.', go: ['Les dialogues', 'dialogues'] },
  'cartes-8': { how: 'Maîtrise 8 flashcards en appuyant sur « Je connais ».', tip: 'Retourne la carte et écoute la prononciation avant de répondre.', go: ['Faire des flashcards', 'mode:cards'] },
  'cartes-50': { how: 'Maîtrise 50 flashcards.', tip: 'Change de niveau dans le labo pour découvrir d’autres cartes.', go: ['Faire des flashcards', 'mode:cards'] },
  'quiz-serie-3': { how: 'Donne 3 bonnes réponses d’affilée au quiz express.', tip: 'Lis bien l’explication après chaque erreur.', go: ['Faire un quiz', 'mode:quiz'] },
  'quiz-serie-10': { how: 'Donne 10 bonnes réponses d’affilée au quiz express.', tip: 'Commence par un niveau où tu te sens à l’aise.', go: ['Faire un quiz', 'mode:quiz'] },
  'revision-1': { how: 'Réussis un élément en révision plusieurs fois, à des jours différents, jusqu’à le maîtriser.', tip: 'Tes erreurs arrivent automatiquement dans la révision.', go: ['Mes révisions', 'mode:review'] },
  'revision-25': { how: 'Maîtrise 25 éléments en révision.', tip: 'Fais tes révisions chaque jour : elles reviennent au bon moment.', go: ['Mes révisions', 'mode:review'] },
  sommet: { how: 'Obtiens le niveau C1 ou C2 au test de niveau, dans n’importe quelle langue.', tip: 'Tu peux repasser le test quand tu veux.', go: ['Passer le test', 'placement'] },
}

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
