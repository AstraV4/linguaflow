// Flo réagit à ce que fait l'apprenant (bonne réponse, erreur, leçon validée…).
// Les écrans envoient un événement ; la barre de l'application affiche Flo et sa bulle.
const pick = (a) => a[Math.floor(Math.random() * a.length)]
const OK = ['Bravo !', 'Yes! Well done!', 'Excellent !', 'Nice one! 👏', 'Parfait !', 'Great job!']
const KO = ['Pas grave, je la garde pour la révision.', 'Presque ! Lis bien l’explication.', 'On apprend de ses erreurs 💪', 'Je la note : on la reverra demain.']

export function floSay(mood, text) {
  window.dispatchEvent(new CustomEvent('lf:flo', { detail: { mood, text } }))
}
export const floRight = (text) => floSay('cheer', text || pick(OK))
export const floWrong = (text) => floSay('think', text || pick(KO))

// Mode application : site ouvert depuis l'icône de l'écran d'accueil (ou ?app=1 pour essayer).
export function isAppMode() {
  if (typeof window === 'undefined') return false
  try {
    if (new URLSearchParams(location.search).get('app') === '1') sessionStorage.setItem('lf:app', '1')
    if (new URLSearchParams(location.search).get('app') === '0') sessionStorage.removeItem('lf:app')
    if (sessionStorage.getItem('lf:app') === '1') return true
  } catch {}
  return window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true
}
