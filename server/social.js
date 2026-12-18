// Amis, ligue de la semaine et duels de quiz.
// Chaque utilisateur choisit un pseudo unique ; une demande d'ami doit être acceptée.
// Un ami voit seulement l'essentiel : pseudo, langue apprise, niveau, XP de la semaine, série, nombre de badges.
// Jamais l'e-mail, jamais les erreurs ni la file de révision.
import { randomInt } from 'node:crypto'
import { content, ALL_LANGS } from '../src/data/index.js'
import { badgeList } from '../src/lib/badges.js'
import { localNow } from './reminders.js'
import { cleanAvatar } from '../src/lib/profile.js'

const TZ = 'Europe/Paris'
const USERNAME_RE = /^[A-Za-z0-9_.]{3,20}$/
const MAX_FRIENDS = 100
const DUEL_QUESTIONS = 10
const DUEL_DAYS = 7

let pool = null
let notify = async () => 0
export async function initSocial(db, notifyUser) {
  pool = db
  if (notifyUser) notify = notifyUser
  await pool.query(`
    ALTER TABLE users ADD COLUMN IF NOT EXISTS username TEXT;
    CREATE UNIQUE INDEX IF NOT EXISTS users_username_idx ON users (lower(username));
    CREATE TABLE IF NOT EXISTS friendships (
      user_a BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      user_b BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      requested_by BIGINT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      PRIMARY KEY (user_a, user_b),
      CHECK (user_a < user_b)
    );
    CREATE INDEX IF NOT EXISTS friendships_b_idx ON friendships(user_b);
    CREATE TABLE IF NOT EXISTS duels (
      id BIGSERIAL PRIMARY KEY,
      from_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      to_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      lang TEXT NOT NULL,
      level TEXT NOT NULL,
      questions JSONB NOT NULL,
      from_answers JSONB, to_answers JSONB,
      from_score INT, to_score INT,
      from_ms INT, to_ms INT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      expires_at TIMESTAMPTZ NOT NULL
    );
    CREATE INDEX IF NOT EXISTS duels_from_idx ON duels(from_id);
    CREATE INDEX IF NOT EXISTS duels_to_idx ON duels(to_id);
  `)
}

/* ---------- Statistiques visibles par les amis ---------- */
const shift = (date, n) => { const d = new Date(`${date}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }
/** Lundi de la semaine en cours (heure de Paris) et nombre de jours restants avant la remise à zéro. */
export function weekInfo(now = new Date()) {
  const today = localNow(TZ, now).date
  const dow = (new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7 // 0 = lundi
  return { today, monday: shift(today, -dow), daysLeft: 7 - dow }
}
export function publicStats(data, now = new Date()) {
  const p = data || {}
  const days = p.days || {}
  const { today, monday } = weekInfo(now)
  let weekXp = 0
  for (let d = monday; d <= today; d = shift(d, 1)) weekXp += days[d] || 0
  let streak = 0
  let d = days[today] ? today : shift(today, -1)
  while (days[d]) { streak++; d = shift(d, -1) }
  const lang = ALL_LANGS.includes(p.lang) ? p.lang : 'en'
  const level = lang === 'en' ? p.level || 'A1' : p.langLevels?.[lang]?.level || 'A1'
  const avatar = cleanAvatar(p.profile?.avatar)
  // Progression masquée par l'utilisateur : ses amis voient seulement son pseudo et son avatar.
  if (p.profile?.hideStats === true) return { hidden: true, avatar, lang: null, level: null, weekXp: 0, streak: 0, badges: 0 }
  return { avatar, lang, level, weekXp, streak, badges: badgeList(p).filter((b) => b.earned).length }
}

/* ---------- Requêtes utilitaires ---------- */
const pair = (x, y) => (BigInt(x) < BigInt(y) ? [x, y] : [y, x])
async function userByName(name) {
  const { rows } = await pool.query('SELECT id, username FROM users WHERE lower(username) = lower($1)', [name])
  return rows[0] || null
}
async function relation(me, other) {
  const [a, b] = pair(me, other)
  const { rows } = await pool.query('SELECT requested_by, status FROM friendships WHERE user_a = $1 AND user_b = $2', [a, b])
  return rows[0] || null
}
const appUrl = (path) => `/?${path}`

/* ---------- Duels ---------- */
function pickQuestions(lang, level) {
  const n = content(lang).QUIZ[level].length
  const idx = [...Array(n).keys()]
  for (let i = idx.length - 1; i > 0; i--) { const j = randomInt(i + 1); [idx[i], idx[j]] = [idx[j], idx[i]] }
  return idx.slice(0, Math.min(DUEL_QUESTIONS, n))
}
function duelView(d, me, names) {
  const mine = String(d.from_id) === String(me)
  const myScore = mine ? d.from_score : d.to_score
  const theirScore = mine ? d.to_score : d.from_score
  const played = myScore !== null && myScore !== undefined
  const theyPlayed = theirScore !== null && theirScore !== undefined
  const expired = new Date(d.expires_at) < new Date()
  const quiz = content(d.lang).QUIZ[d.level] || []
  const qs = d.questions.map((i) => quiz[i]).filter(Boolean)
  const myAnswers = (mine ? d.from_answers : d.to_answers) || []
  const view = {
    id: String(d.id), opponent: names[String(mine ? d.to_id : d.from_id)] || '?', challenger: mine,
    lang: d.lang, level: d.level, total: qs.length, createdAt: d.created_at,
    status: played && theyPlayed ? 'done' : expired ? 'expired' : played ? 'waiting' : 'to_play',
    myScore: played ? myScore : null,
    // Le score de l'adversaire reste caché tant qu'on n'a pas joué.
    theirScore: played && theyPlayed ? theirScore : null,
    myMs: played ? (mine ? d.from_ms : d.to_ms) : null,
    theirMs: played && theyPlayed ? (mine ? d.to_ms : d.from_ms) : null,
  }
  if (!played && !expired) view.questions = qs.map((q) => ({ q: q.q, options: q.options }))
  if (played) view.review = qs.map((q, i) => ({ q: q.q, options: q.options, answer: q.answer, mine: myAnswers[i] ?? null, why: q.why }))
  if (view.status === 'done') {
    const a = view.myScore, b = view.theirScore
    view.result = a !== b ? (a > b ? 'win' : 'lose') : view.myMs === view.theirMs ? 'draw' : view.myMs < view.theirMs ? 'win' : 'lose'
  }
  return view
}

/* ---------- Vue d'ensemble ---------- */
async function overview(user) {
  const { rows: meRows } = await pool.query('SELECT u.username, p.data FROM users u LEFT JOIN progress p ON p.user_id = u.id WHERE u.id = $1', [user.id])
  const { rows } = await pool.query(
    `SELECT f.requested_by, f.status, u.id, u.username, p.data
     FROM friendships f
     JOIN users u ON u.id = CASE WHEN f.user_a = $1 THEN f.user_b ELSE f.user_a END
     LEFT JOIN progress p ON p.user_id = u.id
     WHERE f.user_a = $1 OR f.user_b = $1
     ORDER BY f.created_at`,
    [user.id],
  )
  const friends = [], incoming = [], outgoing = []
  for (const r of rows) {
    if (!r.username) continue
    if (r.status === 'accepted') friends.push({ username: r.username, ...publicStats(r.data) })
    else if (String(r.requested_by) === String(user.id)) outgoing.push({ username: r.username })
    else incoming.push({ username: r.username })
  }
  const { rows: duelRows } = await pool.query(
    `SELECT d.*, uf.username AS from_name, ut.username AS to_name FROM duels d
     JOIN users uf ON uf.id = d.from_id JOIN users ut ON ut.id = d.to_id
     WHERE (d.from_id = $1 OR d.to_id = $1) AND d.created_at > now() - interval '21 days'
     ORDER BY d.created_at DESC LIMIT 30`,
    [user.id],
  )
  const duels = duelRows.map((d) => duelView(d, user.id, { [String(d.from_id)]: d.from_name, [String(d.to_id)]: d.to_name }))
  // Ses propres statistiques restent visibles pour soi, même masquées aux amis.
  const myData = meRows[0]?.data || {}
  const me = { username: meRows[0]?.username || null, ...publicStats({ ...myData, profile: { ...myData.profile, hideStats: false } }), hiddenFromFriends: myData.profile?.hideStats === true }
  return { me, friends, incoming, outgoing, duels, week: weekInfo() }
}

/* ---------- Routes ---------- */
export async function socialApi(route, { req, res, user, readJson, send, limited }) {
  if (!user) return send(res, 401, { error: 'not_signed_in' })
  if (route === 'GET /api/social') return send(res, 200, await overview(user))
  if (limited(`social:${user.id}`, 120, 60 * 60 * 1000)) return send(res, 429, { error: 'rate_limited' })
  const body = await readJson(req)

  if (route === 'PUT /api/social/username') {
    const name = String(body.username || '').trim()
    if (!USERNAME_RE.test(name)) return send(res, 400, { error: 'invalid_username' })
    try {
      await pool.query('UPDATE users SET username = $1 WHERE id = $2', [name, user.id])
    } catch (err) {
      if (err.code === '23505') return send(res, 409, { error: 'username_taken' })
      throw err
    }
    return send(res, 200, await overview(user))
  }

  const { rows: meRows } = await pool.query('SELECT username FROM users WHERE id = $1', [user.id])
  const myName = meRows[0]?.username
  if (!myName) return send(res, 400, { error: 'username_required' })
  const other = USERNAME_RE.test(String(body.username || '')) ? await userByName(String(body.username)) : null

  if (route === 'POST /api/social/request') {
    if (!other) return send(res, 404, { error: 'user_not_found' })
    if (String(other.id) === String(user.id)) return send(res, 400, { error: 'self' })
    const rel = await relation(user.id, other.id)
    if (rel?.status === 'accepted') return send(res, 409, { error: 'already_friends' })
    const [a, b] = pair(user.id, other.id)
    if (rel && String(rel.requested_by) !== String(user.id)) {
      // L'autre personne m'avait déjà invité : on devient amis directement.
      await pool.query("UPDATE friendships SET status = 'accepted' WHERE user_a = $1 AND user_b = $2", [a, b])
      notify(other.id, { title: '🤝 Nouvel ami', body: `${myName} a accepté ta demande d’ami.`, url: appUrl('amis=1') }, 'linguaflow-friends').catch(() => {})
    } else if (!rel) {
      const { rows: c } = await pool.query('SELECT count(*)::int AS n FROM friendships WHERE user_a = $1 OR user_b = $1', [user.id])
      if (c[0].n >= MAX_FRIENDS) return send(res, 400, { error: 'too_many_friends' })
      await pool.query('INSERT INTO friendships (user_a, user_b, requested_by) VALUES ($1, $2, $3)', [a, b, user.id])
      notify(other.id, { title: '👋 Demande d’ami', body: `${myName} veut t’ajouter en ami sur LinguaFlow.`, url: appUrl('amis=1') }, 'linguaflow-friends').catch(() => {})
    }
    return send(res, 200, await overview(user))
  }

  if (route === 'POST /api/social/respond') {
    if (!other) return send(res, 404, { error: 'user_not_found' })
    const rel = await relation(user.id, other.id)
    if (!rel || rel.status !== 'pending' || String(rel.requested_by) === String(user.id)) return send(res, 404, { error: 'no_request' })
    const [a, b] = pair(user.id, other.id)
    if (body.accept === true) {
      await pool.query("UPDATE friendships SET status = 'accepted' WHERE user_a = $1 AND user_b = $2", [a, b])
      notify(other.id, { title: '🤝 Nouvel ami', body: `${myName} a accepté ta demande d’ami.`, url: appUrl('amis=1') }, 'linguaflow-friends').catch(() => {})
    } else {
      await pool.query('DELETE FROM friendships WHERE user_a = $1 AND user_b = $2', [a, b])
    }
    return send(res, 200, await overview(user))
  }

  if (route === 'POST /api/social/remove') {
    if (!other) return send(res, 404, { error: 'user_not_found' })
    const [a, b] = pair(user.id, other.id)
    await pool.query('DELETE FROM friendships WHERE user_a = $1 AND user_b = $2', [a, b])
    await pool.query('DELETE FROM duels WHERE (from_id = $1 AND to_id = $2) OR (from_id = $2 AND to_id = $1)', [user.id, other.id])
    return send(res, 200, await overview(user))
  }

  if (route === 'POST /api/social/duel') {
    if (!other) return send(res, 404, { error: 'user_not_found' })
    const rel = await relation(user.id, other.id)
    if (rel?.status !== 'accepted') return send(res, 403, { error: 'not_friends' })
    const lang = ALL_LANGS.includes(body.lang) ? body.lang : null
    const level = lang && content(lang).LEVEL_IDS.includes(body.level) ? body.level : null
    if (!lang || !level) return send(res, 400, { error: 'invalid_duel' })
    const { rows: open } = await pool.query(
      'SELECT count(*)::int AS n FROM duels WHERE from_id = $1 AND to_score IS NULL AND expires_at > now()', [user.id])
    if (open[0].n >= 20) return send(res, 400, { error: 'too_many_duels' })
    const { rows } = await pool.query(
      `INSERT INTO duels (from_id, to_id, lang, level, questions, expires_at)
       VALUES ($1, $2, $3, $4, $5, now() + make_interval(days => $6)) RETURNING *`,
      [user.id, other.id, lang, level, JSON.stringify(pickQuestions(lang, level)), DUEL_DAYS],
    )
    return send(res, 200, { duel: duelView(rows[0], user.id, { [String(user.id)]: myName, [String(other.id)]: other.username }) })
  }

  if (route === 'POST /api/social/duel/answer') {
    const id = /^\d{1,18}$/.test(String(body.id || '')) ? String(body.id) : null
    if (!id) return send(res, 404, { error: 'duel_not_found' })
    const { rows } = await pool.query(
      `SELECT d.*, uf.username AS from_name, ut.username AS to_name FROM duels d
       JOIN users uf ON uf.id = d.from_id JOIN users ut ON ut.id = d.to_id
       WHERE d.id = $1 AND (d.from_id = $2 OR d.to_id = $2)`,
      [id, user.id],
    )
    const d = rows[0]
    if (!d) return send(res, 404, { error: 'duel_not_found' })
    if (new Date(d.expires_at) < new Date()) return send(res, 410, { error: 'duel_expired' })
    const mine = String(d.from_id) === String(user.id)
    if ((mine ? d.from_score : d.to_score) !== null) return send(res, 409, { error: 'duel_played' })
    const quiz = content(d.lang).QUIZ[d.level]
    const answers = Array.isArray(body.answers) ? body.answers.slice(0, d.questions.length).map((x) => (Number.isInteger(x) && x >= 0 && x < 10 ? x : null)) : []
    // Le score est calculé ici, à partir des bonnes réponses : il ne peut pas être falsifié.
    const score = d.questions.reduce((n, qi, i) => n + (answers[i] === quiz[qi].answer ? 1 : 0), 0)
    const ms = Math.min(3_600_000, Math.max(1000, Number.isFinite(+body.ms) ? Math.floor(+body.ms) : 3_600_000))
    const col = mine ? 'from' : 'to'
    // Mise à jour conditionnelle : un double envoi simultané ne peut pas jouer deux fois.
    const { rows: upd } = await pool.query(
      `UPDATE duels SET ${col}_answers = $1, ${col}_score = $2, ${col}_ms = $3 WHERE id = $4 AND ${col}_score IS NULL RETURNING *`,
      [JSON.stringify(answers), score, ms, id],
    )
    if (!upd[0]) return send(res, 409, { error: 'duel_played' })
    const names = { [String(d.from_id)]: d.from_name, [String(d.to_id)]: d.to_name }
    const view = duelView(upd[0], user.id, names)
    const otherId = mine ? d.to_id : d.from_id
    if (view.status === 'done') {
      notify(otherId, { title: '⚔️ Duel terminé', body: `${myName} a joué votre duel : viens voir qui a gagné !`, url: appUrl('amis=1') }, 'linguaflow-duel').catch(() => {})
    } else if (mine) {
      notify(otherId, { title: '⚔️ Nouveau défi', body: `${myName} te défie sur un quiz ${d.level} : ${score}/${view.total}. À toi de jouer !`, url: appUrl('amis=1') }, 'linguaflow-duel').catch(() => {})
    }
    return send(res, 200, { duel: view })
  }
  return send(res, 404, { error: 'not_found' })
}
