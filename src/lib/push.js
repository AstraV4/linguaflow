// Notifications push du rappel quotidien (côté navigateur).
const API = '/api/reminder'

export const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
export const isStandalone = () => window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true
export const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
export const timeZone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Paris' } catch { return 'Europe/Paris' } }

async function call(path, method = 'GET', body) {
  const r = await fetch(API + path, {
    method, credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await r.json().catch(() => ({}))
  if (!r.ok) throw Object.assign(new Error(data.error || 'error'), { status: r.status, code: data.error })
  return data
}
export const getReminder = () => call('')
export const setReminder = (hour, enabled = true) => call('', 'PUT', { hour, enabled, tz: timeZone() })
export const sendTest = () => call('/test', 'POST', {})

const b64ToBytes = (s) => {
  const pad = '='.repeat((4 - (s.length % 4)) % 4)
  const raw = atob((s + pad).replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(raw, (c) => c.charCodeAt(0))
}
async function registration() {
  const reg = await navigator.serviceWorker.register('sw.js')
  await navigator.serviceWorker.ready
  return reg
}
export async function currentSubscription() {
  if (!pushSupported()) return null
  const reg = await navigator.serviceWorker.getRegistration()
  return reg ? reg.pushManager.getSubscription() : null
}
// À appeler depuis un clic : le navigateur exige un geste de l'utilisateur pour demander la permission.
export async function enablePush(publicKey, hour) {
  const perm = await Notification.requestPermission()
  if (perm !== 'granted') throw Object.assign(new Error('denied'), { code: perm === 'denied' ? 'denied' : 'dismissed' })
  const reg = await registration()
  let sub = await reg.pushManager.getSubscription()
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(publicKey) })
  return call('/subscribe', 'POST', { subscription: sub.toJSON(), hour, tz: timeZone() })
}
export async function disablePush() {
  const sub = await currentSubscription()
  if (!sub) return getReminder()
  const endpoint = sub.endpoint
  await sub.unsubscribe().catch(() => {})
  return call('/unsubscribe', 'POST', { endpoint })
}
