// Client de l'API des comptes (servie par server/index.js sur le même domaine).
// Sur un hébergement sans serveur (GitHub Pages), /api/health n'existe pas : les comptes sont masqués.

export const ERRORS = {
  invalid_email: 'Adresse e-mail invalide.',
  weak_password: 'Le mot de passe doit contenir au moins 8 caractères.',
  invalid_password: 'Mot de passe trop long (128 caractères maximum).',
  email_taken: 'Un compte existe déjà avec cette adresse. Connectez-vous plutôt.',
  bad_credentials: 'E-mail ou mot de passe incorrect.',
  rate_limited: 'Trop de tentatives. Réessayez dans quelques minutes.',
  accounts_unavailable: 'Les comptes sont momentanément indisponibles.',
  network: 'Connexion impossible. Vérifiez votre réseau et réessayez.',
  mail_unavailable: 'L’envoi d’e-mails n’est pas encore activé sur ce site.',
  invalid_reset: 'Ce lien n’est plus valable : il a expiré ou a déjà servi. Demandez-en un nouveau.',
  not_signed_in: 'Connectez-vous d’abord.',
  invalid_username: 'Pseudo : 3 à 20 caractères, lettres sans accents, chiffres, point ou tiret bas.',
  username_taken: 'Ce pseudo est déjà pris. Essayez une variante.',
  username_required: 'Choisissez d’abord votre pseudo.',
  user_not_found: 'Aucun utilisateur avec ce pseudo.',
  self: 'C’est votre propre pseudo !',
  already_friends: 'Vous êtes déjà amis.',
  too_many_friends: 'Vous avez atteint la limite de 100 amis.',
  not_friends: 'Vous devez être amis pour vous défier.',
  no_request: 'Cette demande n’existe plus.',
  invalid_duel: 'Ce duel ne peut pas être créé.',
  too_many_duels: 'Trop de duels en attente : attendez que vos amis jouent.',
  duel_expired: 'Ce duel a expiré.',
  duel_played: 'Vous avez déjà joué ce duel.',
  duel_not_found: 'Ce duel n’existe plus.',
  bad_password: 'Mot de passe actuel incorrect.',
}
export const errorText = (code) => ERRORS[code] || 'Une erreur est survenue. Réessayez.'

async function call(method, path, body) {
  let res
  try {
    res = await fetch(`/api/${path}`, {
      method,
      credentials: 'same-origin',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw Object.assign(new Error('network'), { code: 'network' })
  }
  const isJson = (res.headers.get('content-type') || '').includes('application/json')
  const data = isJson ? await res.json().catch(() => ({})) : {}
  if (!res.ok || !isJson) throw Object.assign(new Error(data.error || 'http'), { code: data.error || 'http', status: res.status })
  return data
}

let healthP = null
const health = () => (healthP ||= call('GET', 'health').catch(() => ({})))
export async function accountsAvailable() { return (await health()).accounts === true }
/** L'envoi d'e-mails (mot de passe oublié) est-il configuré sur le serveur ? */
export async function mailAvailable() { return (await health()).mail === true }
export const fetchMe = () => call('GET', 'me')
export const register = (email, password, progress) => call('POST', 'register', { email, password, progress })
export const login = (email, password) => call('POST', 'login', { email, password })
export const logout = () => call('POST', 'logout', {})
export const pushProgress = (progress) => call('PUT', 'progress', { progress })
export const deleteAccount = (password) => call('POST', 'account/delete', { password })
export const forgotPassword = (email) => call('POST', 'password/forgot', { email })
export const resetPassword = (token, password) => call('POST', 'password/reset', { token, password })

/* ---------- Amis, ligue et duels ---------- */
export const social = () => call('GET', 'social')
export const setUsername = (username) => call('PUT', 'social/username', { username })
export const friendRequest = (username) => call('POST', 'social/request', { username })
export const friendRespond = (username, accept) => call('POST', 'social/respond', { username, accept })
export const friendRemove = (username) => call('POST', 'social/remove', { username })
export const createDuel = (username, lang, level) => call('POST', 'social/duel', { username, lang, level })
export const answerDuel = (id, answers, ms) => call('POST', 'social/duel/answer', { id, answers, ms })

/* ---------- Sécurité du compte (profil) ---------- */
export const changePassword = (current, next) => call('POST', 'account/password', { current, next })
export const changeEmail = (password, email) => call('POST', 'account/email', { password, email })
/** Télécharge toutes les données du compte (fichier JSON). */
export async function exportData() {
  const data = await call('GET', 'account/export')
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: 'linguaflow-mes-donnees.json' })
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}
