// Liens spéciaux reçus par e-mail ou partagés : ?reset=… (mot de passe oublié), ?ami=pseudo (invitation),
// ?amis=1 (notification d'un ami ou d'un duel). Lus une seule fois au chargement, puis retirés de l'adresse.
const params = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams()
const USERNAME_RE = /^[A-Za-z0-9_.]{3,20}$/
export const resetToken = /^[A-Za-z0-9_-]{20,100}$/.test(params.get('reset') || '') ? params.get('reset') : null
const invite = params.get('ami')
if (invite && USERNAME_RE.test(invite)) { try { sessionStorage.setItem('lf:invite', invite) } catch {} }
export const openFriends = params.has('amis') || params.has('ami')
if (typeof history !== 'undefined' && (params.has('reset') || params.has('ami') || params.has('amis'))) {
  for (const k of ['reset', 'ami', 'amis']) params.delete(k)
  const q = params.toString()
  history.replaceState(null, '', location.pathname + (q ? `?${q}` : '') + location.hash)
}
export const pendingInvite = () => { try { return sessionStorage.getItem('lf:invite') } catch { return null } }
export const clearInvite = () => { try { sessionStorage.removeItem('lf:invite') } catch {} }
export const inviteLink = (username) => `${location.origin}/?ami=${encodeURIComponent(username)}`
