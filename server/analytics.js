// Mesure d'audience anonyme, sans cookie ni bandeau (cadre de l'exemption de consentement de la CNIL) :
// - aucune adresse IP ni identifiant persistant n'est stocké ; un visiteur du jour est reconnu par une empreinte
//   hachée avec un sel aléatoire qui change chaque jour et n'est jamais conservé (impossible de suivre quelqu'un d'un jour à l'autre) ;
// - seules des sommes par jour sont gardées (visites, temps, appareils…), 13 mois au plus ;
// - aucune donnée n'est partagée ni croisée avec d'autres sites.
// Le tableau de bord est réservé aux adresses listées dans ADMIN_EMAILS (variable Railway).
import { createHash, randomBytes } from 'node:crypto'
import { localNow } from './reminders.js'

const TZ = 'Europe/Paris'
const KEEP_DAYS = 396 // 13 mois
let pool = null
let salt = { day: '', value: '' }
const today = () => localNow(TZ).date
const hour = () => localNow(TZ).hour
function daySalt() {
  const d = today()
  if (salt.day !== d) salt = { day: d, value: randomBytes(32).toString('hex') } // en mémoire seulement
  return salt.value
}

export const adminEmails = () => String(process.env.ADMIN_EMAILS || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)
export const isAdmin = (user) => !!user && adminEmails().includes(String(user.email).toLowerCase())

export async function initAnalytics(db) {
  pool = db
  await pool.query(`
    CREATE TABLE IF NOT EXISTS stats_daily (
      day DATE NOT NULL, metric TEXT NOT NULL, dim TEXT NOT NULL DEFAULT '', value BIGINT NOT NULL DEFAULT 0,
      PRIMARY KEY (day, metric, dim)
    );
    CREATE TABLE IF NOT EXISTS stats_visitors (
      day DATE NOT NULL, vhash TEXT NOT NULL, installed BOOLEAN NOT NULL DEFAULT false,
      PRIMARY KEY (day, vhash)
    );
  `)
}
export async function cleanupAnalytics() {
  if (!pool) return
  await pool.query('DELETE FROM stats_visitors WHERE day < $1::date', [today()]).catch(() => {})
  await pool.query(`DELETE FROM stats_daily WHERE day < $1::date - $2::int`, [today(), KEEP_DAYS]).catch(() => {})
}

async function bump(metric, dim = '', n = 1) {
  if (!n) return
  await pool.query(
    `INSERT INTO stats_daily (day, metric, dim, value) VALUES ($1, $2, $3, $4)
     ON CONFLICT (day, metric, dim) DO UPDATE SET value = stats_daily.value + EXCLUDED.value`,
    [today(), metric, String(dim).slice(0, 60), Math.round(n)],
  )
}

/* ---------- Description grossière de l'appareil (aucune empreinte détaillée) ---------- */
function device(ua) {
  const u = String(ua || '')
  const os = /iPhone|iPad|iPod/.test(u) ? 'iOS' : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Mac OS X|Macintosh/.test(u) ? 'macOS' : /CrOS/.test(u) ? 'ChromeOS' : /Linux/.test(u) ? 'Linux' : 'Autre'
  const browser = /Edg\//.test(u) ? 'Edge' : /OPR\/|Opera/.test(u) ? 'Opera' : /SamsungBrowser/.test(u) ? 'Samsung Internet' : /Firefox|FxiOS/.test(u) ? 'Firefox' : /Chrome|CriOS/.test(u) ? 'Chrome' : /Safari/.test(u) ? 'Safari' : 'Autre'
  const type = /iPad|Tablet/.test(u) || (/Android/.test(u) && !/Mobile/.test(u)) ? 'Tablette' : /Mobi|iPhone|Android/.test(u) ? 'Mobile' : 'Ordinateur'
  return { os, browser, type }
}
const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|embedly|monitor/i
const SECTIONS = /^[a-z0-9-]{2,30}$/
const EVENTS = new Set(['lesson', 'pron', 'dialogue', 'placement', 'coach', 'duel', 'flashcard', 'quiz', 'review', 'share', 'install_prompt', 'signup', 'push_on'])

/** POST /api/a : événements envoyés par le site (navigator.sendBeacon). Répond toujours 204. */
export async function collect(req, res, { readJson, clientIp, limited }) {
  const done = () => { res.writeHead(204, { 'Cache-Control': 'no-store' }); res.end() }
  const ua = String(req.headers['user-agent'] || '')
  if (!pool || BOT.test(ua)) return done()
  const ip = clientIp(req)
  if (limited(`a:${ip}`, 300, 60 * 60 * 1000)) return done()
  let b
  try { b = await readJson(req) } catch { return done() }
  if (!b || typeof b !== 'object') return done()
  const vhash = createHash('sha256').update(`${daySalt()}|${ip}|${ua}`).digest('hex').slice(0, 32)
  const t = String(b.t || '')
  try {
    if (t === 'view') {
      const d = device(ua)
      const mode = b.installed === true ? 'Appli installée' : b.app === true ? 'Mode appli (navigateur)' : 'Site'
      const { rowCount } = await pool.query('INSERT INTO stats_visitors (day, vhash, installed) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING', [today(), vhash, b.installed === true])
      await bump('views')
      await bump('mode', mode)
      await bump('hour', String(hour()))
      if (rowCount) {
        await bump('visitors')
        await bump('device', d.type); await bump('os', d.os); await bump('browser', d.browser)
        if (b.installed === true) await bump('installed_users')
        if (b.lang === 'es' || b.lang === 'en') await bump('learn_lang', b.lang)
        if (typeof b.nav === 'string' && /^[a-z]{2}$/.test(b.nav)) await bump('nav_lang', b.nav)
        if (b.returning === true) await bump('returning'); else await bump('new_visitors')
      } else if (b.installed === true) {
        // Même visiteur : l'appli installée est comptée une seule fois par jour.
        await pool.query('UPDATE stats_visitors SET installed = true WHERE day = $1 AND vhash = $2 AND installed = false', [today(), vhash])
          .then((r) => r.rowCount && bump('installed_users'))
      }
      const ref = typeof b.ref === 'string' ? b.ref.toLowerCase().replace(/^www\./, '').slice(0, 60) : ''
      if (ref && /^[a-z0-9.-]+$/.test(ref)) await bump('referrer', ref)
      else if (!ref) await bump('referrer', '(direct)')
    } else if (t === 'time') {
      const s = Math.min(1800, Math.max(0, Math.floor(+b.s || 0)))
      if (s >= 1) { await bump('time', '', s); await bump('time_sessions') }
    } else if (t === 'section' && SECTIONS.test(String(b.id || ''))) {
      await bump('section', b.id)
    } else if (t === 'install') {
      await bump('installs')
    } else if (t === 'event' && EVENTS.has(b.e)) {
      await bump('event', b.e)
    }
  } catch (err) { console.error(`Mesure d'audience : ${err.message}`) }
  return done()
}

/* ---------- Tableau de bord ---------- */
const addDays = (date, n) => { const d = new Date(`${date}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }

export async function adminStats(user, days) {
  const n = [7, 30, 90, 365].includes(days) ? days : 30
  const end = today(), start = addDays(end, -(n - 1)), prevStart = addDays(start, -n)
  const { rows } = await pool.query(
    `SELECT to_char(day, 'YYYY-MM-DD') AS day, metric, dim, value FROM stats_daily WHERE day >= $1::date AND day <= $2::date`,
    [prevStart, end],
  )
  // Séries par jour et répartitions sur la période.
  const dates = Array.from({ length: n }, (_, i) => addDays(start, i))
  const series = {}, dist = {}, total = {}, prev = {}
  for (const r of rows) {
    const v = Number(r.value)
    if (r.day < start) { if (!r.dim) prev[r.metric] = (prev[r.metric] || 0) + v; continue }
    if (!r.dim || ['event'].includes(r.metric)) {
      const key = r.dim ? `${r.metric}:${r.dim}` : r.metric
      ;(series[key] ||= Object.fromEntries(dates.map((d) => [d, 0])))[r.day] += v
      total[key] = (total[key] || 0) + v
    }
    if (r.dim) ((dist[r.metric] ||= {})[r.dim] = (dist[r.metric]?.[r.dim] || 0) + v)
  }
  const asList = (m) => Object.entries(dist[m] || {}).map(([k, v]) => ({ k, v })).sort((a, b) => b.v - a.v)

  // Comptes et apprentissage (base de données).
  const q = async (sql, params = []) => (await pool.query(sql, params)).rows
  const [users] = await q(`SELECT count(*)::int AS total,
    count(*) FILTER (WHERE username IS NOT NULL)::int AS with_username,
    count(*) FILTER (WHERE created_at >= $1::date)::int AS new_period FROM users`, [start])
  const signups = await q(`SELECT to_char((created_at AT TIME ZONE 'Europe/Paris')::date, 'YYYY-MM-DD') AS day, count(*)::int AS n
    FROM users WHERE created_at >= $1::date GROUP BY 1`, [start])
  const [active] = await q(`SELECT
    count(*) FILTER (WHERE updated_at > now() - interval '1 day')::int AS d1,
    count(*) FILTER (WHERE updated_at > now() - interval '7 days')::int AS d7,
    count(*) FILTER (WHERE updated_at > now() - interval '30 days')::int AS d30 FROM progress`)
  const progress = await q('SELECT data FROM progress')
  const learn = { lessons: 0, pron: 0, dialogues: 0, learned: 0, xp: 0, langs: {}, levels: {}, goals: {}, minutes: {}, placement: 0, streak7: 0 }
  for (const { data: p } of progress) {
    learn.lessons += (p.lessonsDone || []).length
    learn.pron += (p.pronDone || []).length
    learn.dialogues += (p.dialoguesDone || []).length
    learn.learned += p.learned || 0
    learn.xp += p.xp || 0
    const lang = p.lang === 'es' ? 'es' : 'en'
    learn.langs[lang] = (learn.langs[lang] || 0) + 1
    const lvl = lang === 'en' ? p.level || 'A1' : p.langLevels?.es?.level || 'A1'
    learn.levels[lvl] = (learn.levels[lvl] || 0) + 1
    if (p.profile?.goal) learn.goals[p.profile.goal] = (learn.goals[p.profile.goal] || 0) + 1
    if (p.profile?.minutes) learn.minutes[p.profile.minutes] = (learn.minutes[p.profile.minutes] || 0) + 1
    if (p.detected || Object.values(p.langLevels || {}).some((x) => x?.detected)) learn.placement++
  }
  const [social] = await q(`SELECT
    (SELECT count(*)::int FROM friendships WHERE status = 'accepted') AS friendships,
    (SELECT count(*)::int FROM friendships WHERE status = 'pending') AS pending,
    (SELECT count(*)::int FROM duels) AS duels,
    (SELECT count(*)::int FROM duels WHERE from_score IS NOT NULL AND to_score IS NOT NULL) AS duels_done,
    (SELECT count(*)::int FROM duels WHERE created_at >= $1::date) AS duels_period`, [start])
  const [push] = await q(`SELECT (SELECT count(DISTINCT user_id)::int FROM push_subs) AS subscribers`).catch(() => [{ subscribers: 0 }])

  return {
    period: { days: n, start, end }, dates, series, total, prev, signups,
    dist: Object.fromEntries(['mode', 'device', 'os', 'browser', 'referrer', 'section', 'hour', 'learn_lang', 'nav_lang', 'event'].map((m) => [m, asList(m)])),
    users, active, learn, social, push,
  }
}
