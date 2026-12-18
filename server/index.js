// Serveur LinguaFlow (Railway) : sert le site compilé (dist/) et l'API des comptes.
// Dépendance unique : pg (PostgreSQL). Sans DATABASE_URL, le site fonctionne sans comptes.
import http from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import pg from 'pg'
import { cleanDays, mergeDays, cleanLessons, mergeLessons, cleanIds, mergeIds } from '../src/lib/days.js'
import { cleanReview, mergeReview } from '../src/lib/review.js'
import { cleanProfile, mergeProfile } from '../src/lib/profile.js'
import { cleanLang, cleanLangLevels, mergeLangLevels } from '../src/lib/lang.js'
import { cleanPath, mergePath } from '../src/lib/path.js'
import { initReminders, reminderApi, notifyUser } from './reminders.js'
import { initPasswordReset, passwordApi, accountApi, mailAvailable, cleanupResets } from './password.js'
import { initSocial, socialApi } from './social.js'
import { initAnalytics, collect, adminStats, isAdmin, cleanupAnalytics } from './analytics.js'

const scrypt = promisify(scryptCb)
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist')
const PORT = Number(process.env.PORT) || 3000
const DATABASE_URL = process.env.DATABASE_URL || ''

const SESSION_COOKIE = 'lf_session'
const SESSION_DAYS = 30
const MAX_BODY = 64 * 1024 // la file de révision synchronisée peut atteindre ~25 Ko
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']

/* ---------- Base de données ---------- */
const pool = DATABASE_URL ? new pg.Pool({ connectionString: DATABASE_URL, max: 5 }) : null
let dbReady = false

async function migrate() {
  if (!pool) return
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id BIGSERIAL PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      pass_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TIMESTAMPTZ NOT NULL
    );
    CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions(user_id);
    CREATE TABLE IF NOT EXISTS progress (
      user_id BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `)
  await initReminders(pool)
  await initPasswordReset(pool)
  await initSocial(pool, notifyUser)
  await initAnalytics(pool)
  dbReady = true
}

/* ---------- Mots de passe (scrypt) ---------- */
const SCRYPT = { N: 16384, r: 8, p: 1, keylen: 64 }
async function hashPassword(password) {
  const salt = randomBytes(16)
  const key = await scrypt(password, salt, SCRYPT.keylen, { N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p })
  return ['scrypt', SCRYPT.N, SCRYPT.r, SCRYPT.p, salt.toString('base64'), key.toString('base64')].join('$')
}
async function verifyPassword(password, stored) {
  const [algo, N, r, p, saltB64, keyB64] = String(stored).split('$')
  if (algo !== 'scrypt') return false
  const expected = Buffer.from(keyB64, 'base64')
  const key = await scrypt(password, Buffer.from(saltB64, 'base64'), expected.length, { N: +N, r: +r, p: +p })
  return key.length === expected.length && timingSafeEqual(key, expected)
}
// Hachage factice : une connexion avec un e-mail inconnu prend le même temps qu'avec un e-mail connu.
const DUMMY_HASH = await hashPassword(randomBytes(12).toString('hex'))

/* ---------- Sessions ---------- */
const sha256 = (s) => createHash('sha256').update(s).digest('hex')
async function createSession(userId) {
  const token = randomBytes(32).toString('base64url')
  await pool.query(
    `INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, now() + make_interval(days => $3))`,
    [sha256(token), userId, SESSION_DAYS],
  )
  return token
}
function parseCookies(req) {
  const out = {}
  for (const part of String(req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=')
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim())
  }
  return out
}
const isHttps = (req) => String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https'
function sessionCookie(req, token, maxAge) {
  return [`${SESSION_COOKIE}=${token}`, 'Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${maxAge}`, isHttps(req) ? 'Secure' : '']
    .filter(Boolean).join('; ')
}
async function currentUser(req) {
  const token = parseCookies(req)[SESSION_COOKIE]
  if (!token || token.length > 100) return null
  const { rows } = await pool.query(
    `SELECT u.id, u.email, u.username FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > now()`,
    [sha256(token)],
  )
  return rows[0] ? { ...rows[0], tokenHash: sha256(token) } : null
}

/* ---------- Progression ---------- */
const int = (v, max) => (Number.isFinite(+v) ? Math.min(max, Math.max(0, Math.floor(+v))) : 0)
function cleanProgress(p) {
  if (!p || typeof p !== 'object') return null
  return {
    level: LEVELS.includes(p.level) ? p.level : 'A1',
    detected: LEVELS.includes(p.detected) ? p.detected : null,
    xp: int(p.xp, 10_000_000),
    learned: int(p.learned, 1_000_000),
    bestStreak: int(p.bestStreak, 100_000),
    days: cleanDays(p.days),
    lessonsDone: cleanLessons(p.lessonsDone),
    review: cleanReview(p.review),
    pronDone: cleanIds(p.pronDone, 'pron'),
    dialoguesDone: cleanIds(p.dialoguesDone, 'dialogue'),
    badgesSeen: cleanIds(p.badgesSeen, 'badge'),
    profile: cleanProfile(p.profile),
    lang: cleanLang(p.lang),
    langLevels: cleanLangLevels(p.langLevels),
    path: cleanPath(p.path),
    theme: p.theme === 'light' ? 'light' : 'dark',
  }
}
// Fusion : les compteurs ne reculent jamais (un appareil en retard n'écrase pas la progression),
// les préférences (niveau, thème) suivent le dernier choix.
function mergeProgress(stored, incoming) {
  if (!stored) return incoming
  if (!incoming) return stored
  return {
    level: incoming.level,
    detected: incoming.detected ?? stored.detected,
    xp: Math.max(stored.xp, incoming.xp),
    learned: Math.max(stored.learned, incoming.learned),
    bestStreak: Math.max(stored.bestStreak, incoming.bestStreak),
    days: mergeDays(stored.days, incoming.days),
    lessonsDone: mergeLessons(stored.lessonsDone, incoming.lessonsDone),
    review: mergeReview(stored.review, incoming.review),
    pronDone: mergeIds(stored.pronDone, incoming.pronDone, 'pron'),
    dialoguesDone: mergeIds(stored.dialoguesDone, incoming.dialoguesDone, 'dialogue'),
    badgesSeen: mergeIds(stored.badgesSeen, incoming.badgesSeen, 'badge'),
    profile: mergeProfile(stored.profile, incoming.profile),
    lang: cleanLang(incoming.lang),
    langLevels: mergeLangLevels(stored.langLevels, incoming.langLevels),
    path: mergePath(stored.path, incoming.path),
    theme: incoming.theme,
  }
}
async function loadProgress(userId) {
  const { rows } = await pool.query('SELECT data FROM progress WHERE user_id = $1', [userId])
  return rows[0] ? cleanProgress(rows[0].data) : null
}
async function saveProgress(userId, incoming) {
  const merged = mergeProgress(await loadProgress(userId), incoming)
  if (!merged) return null
  await pool.query(
    `INSERT INTO progress (user_id, data, updated_at) VALUES ($1, $2, now())
     ON CONFLICT (user_id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`,
    [userId, merged],
  )
  return merged
}

/* ---------- Limitation des tentatives (mémoire) ---------- */
const attempts = new Map()
function limited(key, max, windowMs) {
  const now = Date.now()
  const a = attempts.get(key)
  if (!a || a.reset < now) { attempts.set(key, { n: 1, reset: now + windowMs }); return false }
  a.n += 1
  return a.n > max
}
setInterval(() => {
  const now = Date.now()
  for (const [k, a] of attempts) if (a.reset < now) attempts.delete(k)
  if (dbReady) { pool.query('DELETE FROM sessions WHERE expires_at < now()').catch(() => {}); cleanupResets(); cleanupAnalytics() }
}, 10 * 60 * 1000).unref()
const clientIp = (req) => String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress || '?'

/* ---------- Utilitaires HTTP ---------- */
function send(res, status, body, headers = {}) {
  const data = body === undefined ? '' : JSON.stringify(body)
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers })
  res.end(data)
}
function readJson(req) {
  return new Promise((resolve, reject) => {
    if (!String(req.headers['content-type'] || '').startsWith('application/json')) return reject(Object.assign(new Error('type'), { status: 415 }))
    let size = 0
    let tooBig = false
    const chunks = []
    req.on('data', (c) => {
      size += c.length
      if (size > MAX_BODY) tooBig = true // on lit la suite sans la garder, pour pouvoir répondre 413
      else chunks.push(c)
    })
    req.on('end', () => {
      if (tooBig) return reject(Object.assign(new Error('size'), { status: 413 }))
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')) } catch { reject(Object.assign(new Error('json'), { status: 400 })) }
    })
    req.on('error', reject)
  })
}
// Protection CSRF : les requêtes qui modifient des données doivent venir du site lui-même.
function sameOrigin(req) {
  const origin = req.headers.origin
  if (!origin) return true
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim()
  try { return new URL(origin).host === host } catch { return false }
}
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
function credentials(body) {
  const email = String(body.email || '').trim().toLowerCase()
  const password = String(body.password || '')
  if (!EMAIL_RE.test(email) || email.length > 254) return { error: 'invalid_email' }
  if (password.length < 8) return { error: 'weak_password' }
  if (password.length > 128) return { error: 'invalid_password' }
  return { email, password }
}

/* ---------- API ---------- */
async function api(req, res, url) {
  const route = `${req.method} ${url.pathname}`
  if (route === 'GET /api/health') return send(res, 200, { ok: true, accounts: dbReady, mail: dbReady && mailAvailable(), database: !pool ? 'missing' : dbReady ? 'ready' : 'connecting' })
  if (!dbReady) return send(res, 503, { error: 'accounts_unavailable' })
  if (req.method !== 'GET' && !sameOrigin(req)) return send(res, 403, { error: 'forbidden' })

  if (url.pathname.startsWith('/api/reminder')) {
    await reminderApi(route, { req, res, user: await currentUser(req), readJson, send, limited })
    return
  }
  if (route === 'POST /api/a') return collect(req, res, { readJson, clientIp, limited })
  if (route === 'GET /api/admin/stats') {
    const user = await currentUser(req)
    if (!isAdmin(user)) return send(res, user ? 403 : 401, { error: 'forbidden' })
    return send(res, 200, await adminStats(user, Number(url.searchParams.get('days')) || 30))
  }
  if (url.pathname.startsWith('/api/password/')) {
    await passwordApi(route, { req, res, readJson, send, limited, clientIp, EMAIL_RE, hashPassword, createSession, sessionCookie, loadProgress, SESSION_DAYS })
    return
  }
  if (['POST /api/account/password', 'POST /api/account/email', 'GET /api/account/export'].includes(route)) {
    await accountApi(route, { req, res, user: await currentUser(req), readJson, send, limited, EMAIL_RE, hashPassword, verifyPassword, loadProgress })
    return
  }
  if (url.pathname === '/api/social' || url.pathname.startsWith('/api/social/')) {
    await socialApi(route, { req, res, user: await currentUser(req), readJson, send, limited })
    return
  }

  switch (route) {
    case 'POST /api/register': {
      if (limited(`reg:${clientIp(req)}`, 10, 60 * 60 * 1000)) return send(res, 429, { error: 'rate_limited' })
      const body = await readJson(req)
      const c = credentials(body)
      if (c.error) return send(res, 400, { error: c.error })
      const passHash = await hashPassword(c.password)
      const ins = await pool.query(
        'INSERT INTO users (email, pass_hash) VALUES ($1, $2) ON CONFLICT (email) DO NOTHING RETURNING id, email',
        [c.email, passHash],
      )
      if (!ins.rows[0]) return send(res, 409, { error: 'email_taken' })
      const user = ins.rows[0]
      const progress = await saveProgress(user.id, cleanProgress(body.progress))
      const token = await createSession(user.id)
      return send(res, 201, { user: { email: user.email, username: null }, progress }, { 'Set-Cookie': sessionCookie(req, token, SESSION_DAYS * 86400) })
    }
    case 'POST /api/login': {
      const body = await readJson(req)
      const c = credentials(body)
      if (c.error) return send(res, 401, { error: 'bad_credentials' })
      if (limited(`login-ip:${clientIp(req)}`, 30, 15 * 60 * 1000) || limited(`login:${c.email}`, 10, 15 * 60 * 1000)) {
        return send(res, 429, { error: 'rate_limited' })
      }
      const { rows } = await pool.query('SELECT id, email, username, pass_hash FROM users WHERE email = $1', [c.email])
      const ok = await verifyPassword(c.password, rows[0]?.pass_hash || DUMMY_HASH)
      if (!rows[0] || !ok) return send(res, 401, { error: 'bad_credentials' })
      const token = await createSession(rows[0].id)
      return send(res, 200, { user: { email: rows[0].email, username: rows[0].username || null, admin: isAdmin(rows[0]) }, progress: await loadProgress(rows[0].id) },
        { 'Set-Cookie': sessionCookie(req, token, SESSION_DAYS * 86400) })
    }
    case 'POST /api/logout': {
      const user = await currentUser(req)
      if (user) await pool.query('DELETE FROM sessions WHERE token_hash = $1', [user.tokenHash])
      return send(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(req, '', 0) })
    }
    case 'GET /api/me': {
      const user = await currentUser(req)
      if (!user) return send(res, 401, { error: 'not_signed_in' })
      return send(res, 200, { user: { email: user.email, username: user.username || null, admin: isAdmin(user) }, progress: await loadProgress(user.id) })
    }
    case 'PUT /api/progress': {
      const user = await currentUser(req)
      if (!user) return send(res, 401, { error: 'not_signed_in' })
      if (limited(`sync:${user.id}`, 120, 60 * 1000)) return send(res, 429, { error: 'rate_limited' })
      const incoming = cleanProgress((await readJson(req)).progress)
      if (!incoming) return send(res, 400, { error: 'invalid_progress' })
      return send(res, 200, { progress: await saveProgress(user.id, incoming) })
    }
    case 'POST /api/account/delete': {
      const user = await currentUser(req)
      if (!user) return send(res, 401, { error: 'not_signed_in' })
      if (limited(`del:${user.id}`, 10, 15 * 60 * 1000)) return send(res, 429, { error: 'rate_limited' })
      const body = await readJson(req)
      const { rows } = await pool.query('SELECT pass_hash FROM users WHERE id = $1', [user.id])
      if (!rows[0] || !(await verifyPassword(String(body.password || ''), rows[0].pass_hash))) return send(res, 401, { error: 'bad_credentials' })
      await pool.query('DELETE FROM users WHERE id = $1', [user.id]) // sessions et progression supprimées en cascade
      return send(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(req, '', 0) })
    }
    default:
      return send(res, 404, { error: 'not_found' })
  }
}

/* ---------- Fichiers statiques ---------- */
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.ico': 'image/x-icon', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json', '.xml': 'application/xml', '.mp3': 'audio/mpeg',
}
const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.svg', '.json', '.txt', '.xml', '.webmanifest'])
const cache = new Map()

async function loadFile(file) {
  if (cache.has(file)) return cache.get(file)
  const s = await stat(file).catch(() => null)
  if (!s?.isFile()) return null
  const raw = await readFile(file)
  const ext = path.extname(file).toLowerCase()
  const entry = { raw, gz: COMPRESSIBLE.has(ext) && raw.length > 1024 ? gzipSync(raw) : null, type: TYPES[ext] || 'application/octet-stream' }
  cache.set(file, entry)
  return entry
}

async function serveStatic(req, res, url) {
  let rel
  try { rel = decodeURIComponent(url.pathname) } catch { res.writeHead(400).end(); return }
  let file = path.resolve(ROOT, '.' + rel)
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) { res.writeHead(403).end(); return }
  if (rel === '/admin/') { res.writeHead(301, { Location: '/admin' }).end(); return }
  if (rel.endsWith('/')) file = path.join(file, 'index.html')
  let entry = await loadFile(file)
  let isIndex = path.basename(file) === 'index.html'
  if (!entry) {
    if (path.extname(rel)) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Introuvable'); return }
    entry = await loadFile(path.join(ROOT, 'index.html')) // routes de l'application
    isIndex = true
    if (!entry) { res.writeHead(500).end('Site non compilé'); return }
  }
  const cacheControl = isIndex || rel === '/sw.js' ? 'no-cache' : rel.startsWith('/assets/') || (rel.startsWith('/audio/') && rel.endsWith('.mp3')) ? 'public, max-age=31536000, immutable' : 'public, max-age=3600'
  // Requêtes partielles (Range) : exigées par Safari (iPhone) pour lire l'audio.
  const range = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range || ''))
  if (range && entry.type.startsWith('audio/') && (range[1] !== '' || range[2] !== '')) {
    const size = entry.raw.length
    const start = range[1] === '' ? Math.max(0, size - Number(range[2])) : Number(range[1])
    const end = range[1] === '' || range[2] === '' ? size - 1 : Math.min(Number(range[2]), size - 1)
    if (!(start <= end && start < size)) { res.writeHead(416, { 'Content-Range': `bytes */${size}` }).end(); return }
    res.writeHead(206, { 'Content-Type': entry.type, 'Content-Length': end - start + 1, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Accept-Ranges': 'bytes', 'Cache-Control': cacheControl })
    res.end(req.method === 'HEAD' ? undefined : entry.raw.subarray(start, end + 1))
    return
  }
  const gzip = entry.gz && /\bgzip\b/.test(String(req.headers['accept-encoding'] || ''))
  const body = gzip ? entry.gz : entry.raw
  res.writeHead(200, {
    'Content-Type': entry.type,
    'Content-Length': body.length,
    'Cache-Control': cacheControl,
    ...(entry.type.startsWith('audio/') ? { 'Accept-Ranges': 'bytes' } : {}),
    Vary: 'Accept-Encoding',
    ...(gzip ? { 'Content-Encoding': 'gzip' } : {}),
  })
  res.end(req.method === 'HEAD' ? undefined : body)
}

/* ---------- Serveur ---------- */
const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), geolocation=(), microphone=(self)',
}

const server = http.createServer(async (req, res) => {
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) res.setHeader(k, v)
  if (isHttps(req)) res.setHeader('Strict-Transport-Security', 'max-age=31536000')
  const url = new URL(req.url, 'http://localhost')
  try {
    if (url.pathname.startsWith('/api/')) return await api(req, res, url)
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'method_not_allowed' })
    return await serveStatic(req, res, url)
  } catch (err) {
    if (err.status) return send(res, err.status, { error: 'bad_request' })
    console.error(err)
    if (!res.headersSent) send(res, 500, { error: 'internal' })
  }
})

// La base peut démarrer après le site : on réessaie jusqu'à ce qu'elle réponde.
async function connectDb(attempt = 1) {
  if (!pool) return console.log('DATABASE_URL absente : comptes désactivés.')
  try {
    await migrate()
    console.log('Base de données prête : comptes activés.')
  } catch (err) {
    console.error(`Base injoignable (essai ${attempt}) : ${err.message}`)
    setTimeout(() => connectDb(attempt + 1), Math.min(60, 5 * attempt) * 1000).unref()
  }
}
connectDb()
server.listen(PORT, '0.0.0.0', () => console.log(`LinguaFlow en ligne sur le port ${PORT}`))

const stop = () => { server.close(() => pool?.end().finally(() => process.exit(0))); setTimeout(() => process.exit(0), 8000).unref() }
process.on('SIGTERM', stop)
process.on('SIGINT', stop)
