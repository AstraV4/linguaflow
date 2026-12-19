// Service worker LinguaFlow : affiche le rappel quotidien et ouvre le site au bon endroit.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
// Le réseau reste la source (pas de cache) : ce gestionnaire permet d’installer le site comme une application.
self.addEventListener('fetch', () => {})

self.addEventListener('push', (e) => {
  let d = {}
  try { d = e.data ? e.data.json() : {} } catch { d = { body: e.data && e.data.text() } }
  const base = self.registration.scope
  e.waitUntil(self.registration.showNotification(d.title || 'LinguaFlow', {
    body: d.body || 'C’est l’heure de ta séance d’anglais !',
    icon: new URL('icon-192.png', base).href,
    badge: new URL('icon-192.png', base).href,
    tag: d.tag || 'linguaflow',
    renotify: true,
    data: { url: new URL((d.url || '/').replace(/^\//, ''), base).href },
  }))
})

self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  const url = e.notification.data && e.notification.data.url || self.registration.scope
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    for (const w of wins) {
      if (new URL(w.url).origin === new URL(url).origin && 'navigate' in w) { await w.navigate(url); return w.focus() }
    }
    return self.clients.openWindow(url)
  })())
})
