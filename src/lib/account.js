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

export async function accountsAvailable() {
  try { return (await call('GET', 'health')).accounts === true } catch { return false }
}
export const fetchMe = () => call('GET', 'me')
export const register = (email, password, progress) => call('POST', 'register', { email, password, progress })
export const login = (email, password) => call('POST', 'login', { email, password })
export const logout = () => call('POST', 'logout', {})
export const pushProgress = (progress) => call('PUT', 'progress', { progress })
export const deleteAccount = (password) => call('POST', 'account/delete', { password })
