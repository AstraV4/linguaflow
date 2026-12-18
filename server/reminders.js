// Rappel quotidien par notification push (Web Push, norme VAPID).
// Les clés VAPID sont générées au premier démarrage et gardées dans la base : rien à configurer.
// Envoi à l'heure choisie par chaque utilisateur (dans son fuseau), seulement si c'est utile.
import webpush from 'web-push'
import { reviewStats } from '../src/lib/review.js'
import { goalXp } from '../src/lib/profile.js'

export const DAILY_GOAL = 50
const DEFAULT_TZ = 'Europe/Paris'
const MAX_DEVICES = 10
// Services de notification des navigateurs (Chrome/Edge/Android, Firefox, Safari/iOS, Windows).
// Toute autre adresse est refusée : le serveur ne doit pas envoyer de requêtes vers n'importe quel hôte.
const PUSH_HOSTS = ['fcm.googleapis.com', 'push.services.mozilla.com', 'push.apple.com', 'notify.windows.com']

let pool = null
let publicKey = null

export async function initReminders(db) {
  pool = db
  await pool.query(`
    CREATE TABLE IF NOT EXISTS app_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS push_subs (
      endpoint TEXT PRIMARY KEY,
      user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      p256dh TEXT NOT NULL,
      auth TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS push_subs_user_idx ON push_subs(user_id);
    CREATE TABLE IF NOT EXISTS reminders (
      user_id BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      enabled BOOLEAN NOT NULL DEFAULT true,
      hour SMALLINT NOT NULL DEFAULT 19,
      tz TEXT NOT NULL DEFAULT '${DEFAULT_TZ}',
      last_sent DATE
    );
  `)
  let keys = process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY
    ? { publicKey: process.env.VAPID_PUBLIC_KEY, privateKey: process.env.VAPID_PRIVATE_KEY } : null
  if (!keys) {
    const fresh = webpush.generateVAPIDKeys()
    await pool.query(`INSERT INTO app_settings (key, value) VALUES ('vapid', $1) ON CONFLICT (key) DO NOTHING`, [JSON.stringify(fresh)])
    const { rows } = await pool.query(`SELECT value FROM app_settings WHERE key = 'vapid'`)
    keys = JSON.parse(rows[0].value)
  }
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'https://lvtm.lol', keys.publicKey, keys.privateKey)
  publicKey = keys.publicKey
  setTimeout(tick, 20 * 1000).unref()
  setInterval(tick, 5 * 60 * 1000).unref()
}

/* ---------- Dates dans le fuseau de l'utilisateur ---------- */
export function validTz(tz) {
  if (typeof tz !== 'string' || tz.length > 64) return DEFAULT_TZ
  try { new Intl.DateTimeFormat('en', { timeZone: tz }); return tz } catch { return DEFAULT_TZ }
}
export function localNow(tz, now = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23',
  }).formatToParts(now).map((p) => [p.type, p.value]))
  return { date: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) }
}
const shift = (date, n) => {
  const d = new Date(`${date}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

/* ---------- Le message : seulement si utile ---------- */
export function buildReminder(progress, date) {
  const days = progress?.days || {}
  const today = days[date] || 0
  const due = reviewStats(progress?.review || {}, date).due
  let streak = 0
  for (let d = shift(date, -1); days[d]; d = shift(d, -1)) streak++
  const goal = progress?.profile ? goalXp(progress.profile) : DAILY_GOAL
  if (today >= goal && due === 0) return null
  const s = (n) => (n > 1 ? 's' : '')
  if (due > 0 && streak > 0 && today === 0) {
    return { title: `🔥 Ta série de ${streak} jour${s(streak)} est en jeu`, body: `${due} révision${s(due)} t’attend${due > 1 ? 'ent' : ''} : 5 minutes suffisent pour la prolonger.`, url: '/?revision=1#labo' }
  }
  if (due > 0) return { title: `🧠 ${due} révision${s(due)} t’attend${due > 1 ? 'ent' : ''}`, body: 'Flo a préparé tes erreurs à revoir. Quelques minutes suffisent.', url: '/?revision=1#labo' }
  if (streak > 0 && today === 0) return { title: `🔥 Ta série de ${streak} jour${s(streak)} est en jeu`, body: 'Un petit exercice aujourd’hui pour la garder.', url: '/#cours' }
  return { title: `🎯 Objectif du jour : encore ${goal - today} XP`, body: 'Une leçon ou un quiz express et c’est fait !', url: '/#cours' }
}

/* ---------- Envoi ---------- */
async function sendTo(userId, message, tag = 'linguaflow-daily') {
  const { rows } = await pool.query('SELECT endpoint, p256dh, auth FROM push_subs WHERE user_id = $1', [userId])
  let sent = 0
  for (const r of rows) {
    try {
      await webpush.sendNotification({ endpoint: r.endpoint, keys: { p256dh: r.p256dh, auth: r.auth } },
        JSON.stringify({ ...message, tag }), { TTL: 6 * 3600, urgency: 'normal' })
      sent++
    } catch (err) {
      // Abonnement expiré ou révoqué par l'utilisateur : on l'oublie.
      if (err.statusCode === 404 || err.statusCode === 410) await pool.query('DELETE FROM push_subs WHERE endpoint = $1', [r.endpoint])
      else console.error(`Notification non envoyée (${err.statusCode || err.message})`)
    }
  }
  return sent
}

/** Notification ponctuelle (amis, duels) : envoyée seulement si l'utilisateur a activé les notifications. */
export const notifyUser = (userId, message, tag) => (pool ? sendTo(userId, message, tag) : Promise.resolve(0))

let running = false
async function tick() {
  if (running || !pool) return
  running = true
  try {
    const { rows } = await pool.query(`
      SELECT r.user_id, r.hour, r.tz, r.last_sent::text AS last_sent, p.data
      FROM reminders r LEFT JOIN progress p ON p.user_id = r.user_id
      WHERE r.enabled AND EXISTS (SELECT 1 FROM push_subs s WHERE s.user_id = r.user_id)`)
    for (const r of rows) {
      const { date, hour } = localNow(validTz(r.tz))
      // Fenêtre de 3 h après l'heure choisie (au cas où le serveur redémarre pile à ce moment-là).
      if (hour < r.hour || hour >= r.hour + 3 || r.last_sent === date) continue
      // Réservation atomique de l'envoi du jour : jamais deux rappels le même jour.
      const claim = await pool.query(
        'UPDATE reminders SET last_sent = $2 WHERE user_id = $1 AND last_sent IS DISTINCT FROM $2::date RETURNING user_id', [r.user_id, date])
      if (!claim.rows[0]) continue
      const message = buildReminder(r.data, date)
      if (message) await sendTo(r.user_id, message)
    }
  } catch (err) {
    console.error('Rappels :', err.message)
  } finally { running = false }
}

/* ---------- API ---------- */
function validSubscription(sub) {
  const endpoint = String(sub?.endpoint || '')
  const p256dh = String(sub?.keys?.p256dh || '')
  const auth = String(sub?.keys?.auth || '')
  if (endpoint.length > 1000 || !/^[A-Za-z0-9_-]{20,200}$/.test(p256dh) || !/^[A-Za-z0-9_-]{8,100}$/.test(auth)) return null
  let u
  try { u = new URL(endpoint) } catch { return null }
  if (u.protocol !== 'https:' || u.port || !PUSH_HOSTS.some((h) => u.hostname === h || u.hostname.endsWith(`.${h}`))) return null
  return { endpoint, p256dh, auth }
}
const validHour = (h) => (Number.isInteger(h) && h >= 0 && h <= 23 ? h : 19)

async function settings(userId) {
  const { rows } = await pool.query('SELECT enabled, hour, tz FROM reminders WHERE user_id = $1', [userId])
  const { rows: [{ n }] } = await pool.query('SELECT count(*)::int AS n FROM push_subs WHERE user_id = $1', [userId])
  return { publicKey, enabled: rows[0]?.enabled ?? false, hour: rows[0]?.hour ?? 19, tz: rows[0]?.tz ?? DEFAULT_TZ, devices: n }
}

// Retourne true si la route a été traitée.
export async function reminderApi(route, { req, res, user, readJson, send, limited }) {
  if (!route.split(' ')[1].startsWith('/api/reminder')) return false
  if (!user) { send(res, 401, { error: 'not_signed_in' }); return true }
  switch (route) {
    case 'GET /api/reminder':
      send(res, 200, await settings(user.id)); return true
    case 'POST /api/reminder/subscribe': {
      if (limited(`push:${user.id}`, 20, 60 * 60 * 1000)) { send(res, 429, { error: 'rate_limited' }); return true }
      const body = await readJson(req)
      const sub = validSubscription(body.subscription)
      if (!sub) { send(res, 400, { error: 'invalid_subscription' }); return true }
      await pool.query(`INSERT INTO push_subs (endpoint, user_id, p256dh, auth) VALUES ($1, $2, $3, $4)
        ON CONFLICT (endpoint) DO UPDATE SET user_id = $2, p256dh = $3, auth = $4`, [sub.endpoint, user.id, sub.p256dh, sub.auth])
      // Au-delà de 10 appareils, on oublie les plus anciens.
      await pool.query(`DELETE FROM push_subs WHERE user_id = $1 AND endpoint NOT IN
        (SELECT endpoint FROM push_subs WHERE user_id = $1 ORDER BY created_at DESC LIMIT ${MAX_DEVICES})`, [user.id])
      await pool.query(`INSERT INTO reminders (user_id, enabled, hour, tz) VALUES ($1, true, $2, $3)
        ON CONFLICT (user_id) DO UPDATE SET enabled = true, hour = $2, tz = $3`, [user.id, validHour(body.hour), validTz(body.tz)])
      send(res, 200, await settings(user.id)); return true
    }
    case 'PUT /api/reminder': {
      const body = await readJson(req)
      await pool.query(`INSERT INTO reminders (user_id, enabled, hour, tz) VALUES ($1, $2, $3, $4)
        ON CONFLICT (user_id) DO UPDATE SET enabled = $2, hour = $3, tz = $4`,
      [user.id, body.enabled !== false, validHour(body.hour), validTz(body.tz)])
      send(res, 200, await settings(user.id)); return true
    }
    case 'POST /api/reminder/unsubscribe': {
      const body = await readJson(req)
      await pool.query('DELETE FROM push_subs WHERE user_id = $1 AND endpoint = $2', [user.id, String(body.endpoint || '')])
      send(res, 200, await settings(user.id)); return true
    }
    case 'POST /api/reminder/test': {
      if (limited(`push-test:${user.id}`, 5, 10 * 60 * 1000)) { send(res, 429, { error: 'rate_limited' }); return true }
      const sent = await sendTo(user.id, { title: '👋 Coucou, c’est Flo !', body: 'Les rappels fonctionnent. À demain pour ta séance d’anglais !', url: '/#progression' })
      send(res, 200, { sent }); return true
    }
    default:
      send(res, 404, { error: 'not_found' }); return true
  }
}
