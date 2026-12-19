// Catalogue de l'avatar (Flo personnalisé) : pelages, chapeaux, tenues, fonds, cadres.
// Chaque objet est gratuit, s'achète avec des étoiles (gagnées en séance), ou se débloque par une réussite.
// Dessins originaux de LinguaFlow.

export const SLOTS = [
  ['fur', 'Pelage'], ['acc', 'Chapeaux'], ['outfit', 'Tenues'], ['bg', 'Fonds'], ['frame', 'Cadres'],
]

// unlock : { price } (étoiles) | { badge: id } | { exam: 'en-A1' } | { streak: n } | rien (gratuit)
export const ITEMS = {
  fur: [
    { id: 'orange', label: 'Roux' },
    { id: 'arctic', label: 'Arctique' },
    { id: 'fennec', label: 'Fennec' },
    { id: 'night', label: 'Nuit', price: 15 },
    { id: 'rose', label: 'Rose', price: 15 },
    { id: 'mint', label: 'Menthe', price: 25 },
    { id: 'galaxy', label: 'Galaxie', badge: 'xp-1000', how: 'Badge « Diamant » : atteindre 1 000 XP' },
  ],
  acc: [
    { id: 'none', label: 'Aucun' },
    { id: 'glasses', label: 'Lunettes' },
    { id: 'bow', label: 'Nœud' },
    { id: 'cap', label: 'Casquette' },
    { id: 'beret', label: 'Béret', price: 10 },
    { id: 'beanie', label: 'Bonnet', price: 10 },
    { id: 'flowers', label: 'Couronne de fleurs', price: 20 },
    { id: 'cowboy', label: 'Chapeau de cowboy', price: 30 },
    { id: 'party', label: 'Chapeau de fête', streak: 7, how: '7 jours de série' },
    { id: 'tophat', label: 'Haut-de-forme', price: 50 },
    { id: 'crown', label: 'Couronne', badge: 'sommet', how: 'Badge « Sommet » : être placé C1 ou C2' },
  ],
  outfit: [
    { id: 'none', label: 'Écharpe' },
    { id: 'hoodie', label: 'Sweat à capuche' },
    { id: 'sweater', label: 'Pull cœur', price: 10 },
    { id: 'striped', label: 'Marinière', price: 15 },
    { id: 'jersey', label: 'Maillot de sport', price: 20 },
    { id: 'raincoat', label: 'Ciré jaune', price: 25 },
    { id: 'tuxedo', label: 'Smoking', price: 60 },
    { id: 'graduate', label: 'Toge de diplômé', exam: 'any', how: 'Réussir un examen de fin de niveau' },
  ],
  bg: [
    { id: 'none', label: 'Aucun' },
    { id: 'sky', label: 'Ciel' },
    { id: 'sunset', label: 'Coucher de soleil', price: 10 },
    { id: 'beach', label: 'Plage', price: 20 },
    { id: 'mountains', label: 'Montagnes', price: 20 },
    { id: 'city', label: 'Ville la nuit', price: 30 },
    { id: 'space', label: 'Espace', price: 40 },
    { id: 'uk', label: 'Drapeau britannique', exam: 'en-A1', how: 'Réussir l’examen A1 d’anglais' },
    { id: 'es', label: 'Drapeau espagnol', exam: 'es-A1', how: 'Réussir l’examen A1 d’espagnol' },
  ],
  frame: [
    { id: 'none', label: 'Aucun' },
    { id: 'ring', label: 'Anneau' },
    { id: 'leaves', label: 'Feuillage', price: 15 },
    { id: 'rainbow', label: 'Arc-en-ciel', price: 30 },
    { id: 'gold', label: 'Or', streak: 30, how: '30 jours de série' },
    { id: 'fire', label: 'Flammes', badge: 'serie-7', how: 'Badge « Semaine en feu » : 7 jours de série' },
  ],
}
export const DEFAULT_AVATAR = { fur: 'orange', acc: 'none', outfit: 'none', bg: 'none', frame: 'none' }
const ids = (slot) => ITEMS[slot].map((x) => x.id)
export const ALL_ITEM_KEYS = new Set(SLOTS.flatMap(([slot]) => ids(slot).map((id) => `${slot}:${id}`)))
export const findItem = (slot, id) => ITEMS[slot]?.find((x) => x.id === id)

export function cleanAvatar(a) {
  const out = {}
  for (const [slot] of SLOTS) out[slot] = ids(slot).includes(a?.[slot]) ? a[slot] : DEFAULT_AVATAR[slot]
  return out
}
export const cleanOwned = (list) => [...new Set((Array.isArray(list) ? list : []).filter((k) => typeof k === 'string' && ALL_ITEM_KEYS.has(k)))].sort().slice(0, 200)

/** Étoiles disponibles = étoiles gagnées − prix des objets achetés. */
export function starsLeft(profile) {
  const spent = (profile?.owned || []).reduce((n, k) => { const [slot, id] = k.split(':'); return n + (findItem(slot, id)?.price || 0) }, 0)
  return Math.max(0, (profile?.starsEarned || 0) - spent)
}

/**
 * État d'un objet pour cet apprenant : 'owned' (utilisable), 'buy' (achetable), 'locked' (condition non remplie).
 * ctx : { badges: Set d'ids obtenus, exams: [...], streak, bestStreakDays }
 */
export function itemState(slot, item, profile, ctx) {
  if (!item.price && !item.badge && !item.exam && !item.streak) return 'owned'
  if (item.price) return (profile?.owned || []).includes(`${slot}:${item.id}`) ? 'owned' : 'buy'
  if (item.badge) return ctx.badges.has(item.badge) ? 'owned' : 'locked'
  if (item.exam) return (item.exam === 'any' ? ctx.exams.length > 0 : ctx.exams.includes(item.exam)) ? 'owned' : 'locked'
  if (item.streak) return ctx.bestStreakDays >= item.streak ? 'owned' : 'locked'
  return 'locked'
}

/** Étoiles gagnées en fin de séance. */
export function starsFor(mode, r) {
  if (mode === 'exam') return r.passed ? 10 : 0
  if (mode === 'mock') return r.score >= 80 ? 5 : r.score >= 50 ? 2 : 1
  if (mode === 'story') return 2
  if (mode === 'practice') return 1
  return 1 + (r.mistakes === 0 ? 2 : 0)
}
