// Mot de passe oublié : lien à usage unique envoyé par e-mail (service Resend), valable 30 minutes.
// Variables d'environnement (Railway) : RESEND_API_KEY (secret, obligatoire pour activer la fonction),
// MAIL_FROM (expéditeur, domaine vérifié chez Resend), PUBLIC_URL (adresse du site dans le lien).
import { createHash, randomBytes } from 'node:crypto'

const sha256 = (s) => createHash('sha256').update(s).digest('hex')
const TOKEN_MINUTES = 30
const RESEND_URL = () => (process.env.RESEND_BASE_URL || 'https://api.resend.com').replace(/\/+$/, '')
const FROM = () => process.env.MAIL_FROM || 'LinguaFlow <noreply@lvtm.lol>'
const PUBLIC_URL = () => (process.env.PUBLIC_URL || 'https://lvtm.lol').replace(/\/+$/, '')
export const mailAvailable = () => !!process.env.RESEND_API_KEY?.trim()

let pool = null
export async function initPasswordReset(db) {
  pool = db
  await pool.query(`
    CREATE TABLE IF NOT EXISTS password_resets (
      token_hash TEXT PRIMARY KEY,
      user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TIMESTAMPTZ NOT NULL,
      used_at TIMESTAMPTZ
    );
    CREATE INDEX IF NOT EXISTS password_resets_user_idx ON password_resets(user_id);
  `)
}
export const cleanupResets = () => pool?.query("DELETE FROM password_resets WHERE expires_at < now() - interval '1 day'").catch(() => {})

async function sendMail({ to, subject, html, text }) {
  const r = await fetch(`${RESEND_URL()}/emails`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY.trim()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: FROM(), to: [to], subject, html, text }),
  })
  if (!r.ok) throw new Error(`Resend ${r.status}: ${(await r.text()).slice(0, 200)}`)
}

function resetMail(link) {
  const text = `Bonjour,

Vous avez demandé à réinitialiser le mot de passe de votre compte LinguaFlow.
Ouvrez ce lien pour choisir un nouveau mot de passe (valable ${TOKEN_MINUTES} minutes, une seule fois) :
${link}

Si vous n'êtes pas à l'origine de cette demande, ignorez simplement cet e-mail : votre mot de passe ne change pas.

Flo et l'équipe LinguaFlow`
  const html = `<!doctype html><html lang="fr"><body style="margin:0;background:#f4f5fb;font-family:Arial,Helvetica,sans-serif;color:#0f172a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:20px;padding:32px">
<tr><td style="font-size:22px;font-weight:800">Lingua<span style="color:#6366f1">Flow</span></td></tr>
<tr><td style="padding-top:20px;font-size:16px;line-height:1.6">Bonjour,<br>Vous avez demandé à réinitialiser le mot de passe de votre compte LinguaFlow.</td></tr>
<tr><td style="padding:24px 0"><a href="${link}" style="display:inline-block;background:#6366f1;color:#ffffff;text-decoration:none;font-weight:700;padding:14px 24px;border-radius:14px">Choisir un nouveau mot de passe</a></td></tr>
<tr><td style="font-size:14px;line-height:1.6;color:#475569">Ce lien est valable ${TOKEN_MINUTES} minutes et ne fonctionne qu’une fois.<br>Si vous n’êtes pas à l’origine de cette demande, ignorez simplement cet e-mail : votre mot de passe ne change pas.</td></tr>
<tr><td style="padding-top:24px;font-size:13px;color:#94a3b8">Flo et l’équipe LinguaFlow</td></tr>
</table></td></tr></table></body></html>`
  return { subject: 'Réinitialiser votre mot de passe LinguaFlow', text, html }
}

/**
 * Routes : POST /api/password/forgot { email } et POST /api/password/reset { token, password }.
 * La réponse à « forgot » est toujours la même, que le compte existe ou non (pas de fuite d'information),
 * et l'e-mail part en arrière-plan pour que la durée de la réponse ne trahisse rien non plus.
 */
export async function passwordApi(route, ctx) {
  const { req, res, readJson, send, limited, clientIp, EMAIL_RE, hashPassword, createSession, sessionCookie, loadProgress, SESSION_DAYS } = ctx
  if (route === 'POST /api/password/forgot') {
    if (!mailAvailable()) return send(res, 503, { error: 'mail_unavailable' })
    if (limited(`forgot-ip:${clientIp(req)}`, 5, 15 * 60 * 1000)) return send(res, 429, { error: 'rate_limited' })
    const body = await readJson(req)
    const email = String(body.email || '').trim().toLowerCase()
    if (!EMAIL_RE.test(email) || email.length > 254) return send(res, 400, { error: 'invalid_email' })
    if (limited(`forgot:${email}`, 3, 60 * 60 * 1000)) return send(res, 200, { ok: true })
    const { rows } = await pool.query('SELECT id, email FROM users WHERE email = $1', [email])
    if (rows[0]) {
      const token = randomBytes(32).toString('base64url')
      await pool.query('DELETE FROM password_resets WHERE user_id = $1', [rows[0].id])
      await pool.query(
        `INSERT INTO password_resets (token_hash, user_id, expires_at) VALUES ($1, $2, now() + make_interval(mins => $3))`,
        [sha256(token), rows[0].id, TOKEN_MINUTES],
      )
      const mail = resetMail(`${PUBLIC_URL()}/?reset=${token}`)
      sendMail({ to: rows[0].email, ...mail }).catch((err) => console.error(`E-mail de réinitialisation non envoyé : ${err.message}`))
    }
    return send(res, 200, { ok: true })
  }
  if (route === 'POST /api/password/reset') {
    if (limited(`reset-ip:${clientIp(req)}`, 20, 15 * 60 * 1000)) return send(res, 429, { error: 'rate_limited' })
    const body = await readJson(req)
    const token = String(body.token || '')
    const password = String(body.password || '')
    if (password.length < 8) return send(res, 400, { error: 'weak_password' })
    if (password.length > 128) return send(res, 400, { error: 'invalid_password' })
    if (!token || token.length > 100) return send(res, 400, { error: 'invalid_reset' })
    // Le jeton est consommé en une seule requête atomique : deux clics simultanés ne peuvent pas l'utiliser deux fois.
    const { rows } = await pool.query(
      `UPDATE password_resets SET used_at = now()
       WHERE token_hash = $1 AND used_at IS NULL AND expires_at > now() RETURNING user_id`,
      [sha256(token)],
    )
    if (!rows[0]) return send(res, 400, { error: 'invalid_reset' })
    const userId = rows[0].user_id
    await pool.query('UPDATE users SET pass_hash = $1 WHERE id = $2', [await hashPassword(password), userId])
    // Sécurité : toutes les sessions ouvertes (autres appareils) sont fermées, et les autres liens annulés.
    await pool.query('DELETE FROM sessions WHERE user_id = $1', [userId])
    await pool.query('DELETE FROM password_resets WHERE user_id = $1 AND used_at IS NULL', [userId])
    const { rows: u } = await pool.query('SELECT email, username FROM users WHERE id = $1', [userId])
    const session = await createSession(userId)
    return send(res, 200, { user: { email: u[0].email, username: u[0].username || null }, progress: await loadProgress(userId) },
      { 'Set-Cookie': sessionCookie(req, session, SESSION_DAYS * 86400) })
  }
  return send(res, 404, { error: 'not_found' })
}
