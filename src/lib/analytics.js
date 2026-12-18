// Mesure d'audience anonyme (voir server/analytics.js) : aucune donnée personnelle, aucun cookie de suivi.
// Envoie seulement : une visite (mode site / appli / appli installée, provenance), le temps passé à l'écran,
// les sections vues et quelques événements d'usage (leçon validée, message au coach…).
const ENDPOINT = '/api/a'
const hasServer = typeof location !== 'undefined' && !/github\.io$/.test(location.hostname)
const sentSections = new Set()

function post(body) {
  if (!hasServer || typeof navigator === 'undefined') return
  const data = JSON.stringify(body)
  try {
    if (navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, new Blob([data], { type: 'application/json' }))) return
  } catch {}
  fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: data, keepalive: true }).catch(() => {})
}

/** Événement d'usage (liste fermée côté serveur). */
export const track = (e) => post({ t: 'event', e })
/** Section du site ou onglet de l'application vu (une fois par chargement). */
export function trackSection(id) {
  if (!id || sentSections.has(id)) return
  sentSections.add(id)
  post({ t: 'section', id })
}

let started = false
export function startAnalytics({ app = false } = {}) {
  if (started || typeof window === 'undefined') return
  started = true
  // Visiteur qui revient : sa progression existe déjà sur l'appareil (aucun identifiant ajouté pour ça).
  let returning = false, lang = 'en'
  try { const s = JSON.parse(localStorage.getItem('linguaflow:v1') || 'null'); returning = !!s; lang = s?.lang === 'es' ? 'es' : 'en' } catch {}
  const installed = window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true
  let ref = ''
  try { if (document.referrer) { const h = new URL(document.referrer).hostname; if (h !== location.hostname) ref = h } } catch {}
  post({ t: 'view', app, installed, returning, lang, ref, nav: (navigator.language || '').slice(0, 2).toLowerCase() })

  // Temps passé à l'écran : compté seulement quand la page est visible, envoyé quand on la quitte.
  let since = document.visibilityState === 'visible' ? Date.now() : 0
  let acc = 0
  const flush = () => {
    if (since) { acc += (Date.now() - since) / 1000; since = 0 }
    if (acc >= 1) { post({ t: 'time', s: Math.round(acc) }); acc = 0 }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush()
    else since = Date.now()
  })
  window.addEventListener('pagehide', flush)
  // Installation sur l'écran d'accueil (Android, ordinateur ; sur iPhone, l'ouverture depuis l'icône est comptée à part).
  window.addEventListener('appinstalled', () => post({ t: 'install' }))
  window.addEventListener('beforeinstallprompt', () => track('install_prompt'), { once: true })

  // Sections du site réellement affichées.
  if (!app && 'IntersectionObserver' in window) {
    setTimeout(() => {
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { trackSection(e.target.id); io.unobserve(e.target) } }), { threshold: 0.35 })
      document.querySelectorAll('main section[id]').forEach((s) => io.observe(s))
    }, 1500)
  }
}
