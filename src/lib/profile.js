// Profil de l'apprenant (choisi au premier lancement) : objectif, temps par jour, accueil terminé.
// Partagé par le site et le serveur (synchronisation du compte, rappel quotidien).
export const GOALS = {
  travel: { label: 'Voyager', icon: '✈️', hint: 'Se débrouiller à l’aéroport, à l’hôtel, au restaurant' },
  work: { label: 'Travail', icon: '💼', hint: 'Réunions, e-mails, entretiens' },
  study: { label: 'Études et examens', icon: '🎓', hint: 'TOEIC, IELTS, DELE, cours' },
  culture: { label: 'Séries, films, musique', icon: '🎬', hint: 'Comprendre sans sous-titres' },
  other: { label: 'Pour le plaisir', icon: '💡', hint: 'Progresser à mon rythme' },
}
// Temps quotidien → objectif d'XP du jour.
export const PACES = [
  { minutes: 5, xp: 30, label: 'Tranquille' },
  { minutes: 10, xp: 50, label: 'Régulier' },
  { minutes: 15, xp: 80, label: 'Sérieux' },
  { minutes: 20, xp: 120, label: 'Intensif' },
]
// Avatar : Flo personnalisé (pelage et accessoire). Confidentialité : masquer sa progression aux amis.
// Avatar : voir src/lib/avatar.js (catalogue). Étoiles gagnées et objets achetés : boutique de l'avatar.
import { cleanAvatar, cleanOwned, DEFAULT_AVATAR } from './avatar.js'
import { cleanQuests, mergeQuests } from './quests.js'
export { cleanAvatar }
export const DEFAULT_PROFILE = { goal: null, minutes: 10, onboarded: false, coachUsed: false, tourDone: false, checklistHidden: false, avatar: { ...DEFAULT_AVATAR }, hideStats: false, starsEarned: 0, owned: [], sfx: true, quests: cleanQuests(null) }
const stars = (v) => (Number.isFinite(+v) ? Math.min(1_000_000, Math.max(0, Math.floor(+v))) : 0)

export function cleanProfile(p) {
  if (!p || typeof p !== 'object') return { ...DEFAULT_PROFILE }
  return {
    goal: Object.hasOwn(GOALS, p.goal) ? p.goal : null,
    minutes: PACES.some((x) => x.minutes === p.minutes) ? p.minutes : 10,
    onboarded: p.onboarded === true,
    coachUsed: p.coachUsed === true,
    tourDone: p.tourDone === true,
    checklistHidden: p.checklistHidden === true,
    avatar: cleanAvatar(p.avatar),
    hideStats: p.hideStats === true,
    starsEarned: stars(p.starsEarned),
    owned: cleanOwned(p.owned),
    sfx: p.sfx !== false,
    quests: cleanQuests(p.quests),
  }
}
// Fusion entre appareils : préférences du dernier appareil, étapes franchies jamais perdues.
export function mergeProfile(stored, incoming) {
  const a = cleanProfile(stored), b = cleanProfile(incoming)
  return {
    goal: b.goal ?? a.goal,
    minutes: b.onboarded || !a.onboarded ? b.minutes : a.minutes,
    onboarded: a.onboarded || b.onboarded,
    coachUsed: a.coachUsed || b.coachUsed,
    tourDone: a.tourDone || b.tourDone,
    checklistHidden: a.checklistHidden || b.checklistHidden,
    // Choix personnels : ceux de l'appareil le plus récent.
    avatar: b.avatar,
    hideStats: b.hideStats,
    // Étoiles : jamais perdues ; objets achetés : réunis entre appareils.
    starsEarned: Math.max(a.starsEarned, b.starsEarned),
    owned: cleanOwned([...a.owned, ...b.owned]),
    sfx: b.sfx,
    quests: mergeQuests(a.quests, b.quests),
  }
}
export const goalXp = (profile) => (PACES.find((x) => x.minutes === profile?.minutes) || PACES[1]).xp
