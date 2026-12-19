// Comptes : mot de passe oublié (e-mail), amis, ligue de la semaine, duels de quiz.
// Lance son propre serveur (port 8096) et un faux service d'e-mails (port 8097) qui capture les messages.
// Prérequis : une base PostgreSQL vide. Lancer : DATABASE_URL=postgres://… node scripts/test-accounts.mjs
import http from 'node:http'
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { content } from '../src/data/index.js'

const DB = process.env.DATABASE_URL
if (!DB) { console.error('DATABASE_URL manquante'); process.exit(2) }
const PORT = 8096, MAIL_PORT = 8097, BASE = `http://localhost:${PORT}`
let fails = 0
const check = (ok, m) => { console.log(ok ? '  ✓' : '  ✗', m); if (!ok) fails++ }

// Faux Resend : enregistre les e-mails reçus.
const mails = []
const mailServer = http.createServer((req, res) => {
  let b = ''
  req.on('data', (c) => (b += c)).on('end', () => {
    mails.push({ auth: req.headers.authorization, path: req.url, ...JSON.parse(b || '{}') })
    res.writeHead(200, { 'Content-Type': 'application/json' }).end('{"id":"test"}')
  })
}).listen(MAIL_PORT)

const srv = spawn(process.execPath, ['server/index.js'], {
  env: { ...process.env, PORT: String(PORT), RESEND_API_KEY: 're_test', RESEND_BASE_URL: `http://localhost:${MAIL_PORT}`, PUBLIC_URL: BASE, MAIL_FROM: 'LinguaFlow <noreply@example.test>', ADMIN_EMAILS: 'admin@example.test' },
  stdio: ['ignore', 'pipe', 'pipe'],
})
let srvLog = ''
srv.stdout.on('data', (d) => (srvLog += d)); srv.stderr.on('data', (d) => (srvLog += d))
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
for (let i = 0; i < 60; i++) {
  try { const h = await (await fetch(`${BASE}/api/health`)).json(); if (h.accounts) break } catch {}
  await sleep(250)
}

// Petit client avec cookie de session.
function client() {
  let cookie = ''
  const call = async (method, path, body, headers = {}) => {
    const r = await fetch(`${BASE}/api/${path}`, {
      method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}), ...headers },
      body: body ? JSON.stringify(body) : undefined,
    })
    const set = r.headers.get('set-cookie')
    if (set) cookie = set.split(';')[0]
    return { status: r.status, data: await r.json().catch(() => ({})) }
  }
  return { call, get cookie() { return cookie }, set cookie(c) { cookie = c } }
}
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())

try {
  const health = await (await fetch(`${BASE}/api/health`)).json()
  check(health.accounts && health.mail, 'santé : comptes et e-mails disponibles')

  console.log('\n=== Mot de passe oublié ===')
  const alice = client(), bob = client(), carol = client(), dave = client()
  check((await alice.call('POST', 'register', { email: 'alice@example.test', password: 'motdepasse1' })).status === 201, 'inscription d’Alice')
  await bob.call('POST', 'register', { email: 'bob@example.test', password: 'motdepasse2' })
  await carol.call('POST', 'register', { email: 'carol@example.test', password: 'motdepasse3' })
  await dave.call('POST', 'register', { email: 'dave@example.test', password: 'motdepasse4' })
  const aliceOld = alice.cookie

  const anon = client()
  check((await anon.call('POST', 'password/forgot', { email: 'inconnu@example.test' })).status === 200, 'adresse inconnue : même réponse (aucune fuite)')
  check((await anon.call('POST', 'password/forgot', { email: 'pas-un-email' })).status === 400, 'adresse invalide refusée')
  check((await anon.call('POST', 'password/forgot', { email: 'Alice@Example.test' })).status === 200, 'demande pour Alice (majuscules tolérées)')
  await sleep(400)
  check(mails.length === 1, `un seul e-mail envoyé (reçus : ${mails.length})`)
  const m = mails[0] || {}
  check(m.auth === 'Bearer re_test' && m.path === '/emails' && m.to?.[0] === 'alice@example.test' && /noreply@example.test/.test(m.from), 'e-mail : clé, destinataire et expéditeur corrects')
  const token = /reset=([A-Za-z0-9_-]+)/.exec(m.text || '')?.[1]
  check(!!token && m.html.includes(token) && /30 minutes/.test(m.text), 'e-mail : lien de réinitialisation valable 30 minutes')
  check((await anon.call('POST', 'password/reset', { token: 'x'.repeat(43), password: 'nouveaumdp1' })).data.error === 'invalid_reset', 'jeton inventé refusé')
  check((await anon.call('POST', 'password/reset', { token, password: 'court' })).data.error === 'weak_password', 'mot de passe trop court refusé')
  const reset = await anon.call('POST', 'password/reset', { token, password: 'nouveaumdp1' })
  check(reset.status === 200 && reset.data.user?.email === 'alice@example.test' && !!anon.cookie, 'réinitialisation réussie et connexion automatique')
  check((await anon.call('POST', 'password/reset', { token, password: 'encoreautre1' })).data.error === 'invalid_reset', 'lien à usage unique')
  const old = client(); old.cookie = aliceOld
  check((await old.call('GET', 'me')).status === 401, 'les autres sessions d’Alice sont fermées')
  check((await client().call('POST', 'login', { email: 'alice@example.test', password: 'motdepasse1' })).status === 401, 'l’ancien mot de passe ne marche plus')
  check((await alice.call('POST', 'login', { email: 'alice@example.test', password: 'nouveaumdp1' })).status === 200, 'le nouveau mot de passe marche')

  console.log('\n=== Pseudos et amis ===')
  check((await alice.call('POST', 'social/request', { username: 'bob_b' })).data.error === 'username_required', 'pseudo obligatoire avant d’ajouter un ami')
  check((await alice.call('PUT', 'social/username', { username: 'Alice_X' })).status === 200, 'Alice choisit @Alice_X')
  check((await carol.call('PUT', 'social/username', { username: 'alice_x' })).data.error === 'username_taken', 'pseudo unique, sans tenir compte des majuscules')
  check((await carol.call('PUT', 'social/username', { username: 'élise' })).data.error === 'invalid_username', 'pseudo avec accent refusé')
  await bob.call('PUT', 'social/username', { username: 'Bob.B' })
  await carol.call('PUT', 'social/username', { username: 'carol' })
  await dave.call('PUT', 'social/username', { username: 'dave' })
  check((await alice.call('POST', 'social/request', { username: 'alice_x' })).data.error === 'self', 'impossible de s’ajouter soi-même')
  check((await alice.call('POST', 'social/request', { username: 'personne' })).data.error === 'user_not_found', 'pseudo inconnu')
  const req = await alice.call('POST', 'social/request', { username: 'bob.b' })
  check(req.status === 200 && req.data.outgoing.some((o) => o.username === 'Bob.B'), 'demande envoyée à @Bob.B')
  let b = (await bob.call('GET', 'social')).data
  check(b.incoming.some((o) => o.username === 'Alice_X') && b.friends.length === 0, 'Bob voit la demande d’Alice')
  check(!JSON.stringify(b).includes('@example.test'), 'aucune adresse e-mail dans les données d’amis')
  b = (await bob.call('POST', 'social/respond', { username: 'Alice_X', accept: true })).data
  check(b.friends.some((f) => f.username === 'Alice_X'), 'Bob accepte : ils sont amis')
  await carol.call('POST', 'social/request', { username: 'alice_x' })
  const cross = await alice.call('POST', 'social/request', { username: 'carol' })
  check(cross.data.friends.some((f) => f.username === 'carol'), 'demandes croisées : amitié acceptée automatiquement')

  console.log('\n=== Ligue de la semaine ===')
  await bob.call('PUT', 'progress', { progress: { xp: 500, days: { [today]: 40 }, lang: 'es', langLevels: { es: { level: 'B2', detected: 'B2' } } } })
  await carol.call('PUT', 'progress', { progress: { xp: 90, days: { [today]: 15 } } })
  let a = (await alice.call('GET', 'social')).data
  const fb = a.friends.find((f) => f.username === 'Bob.B')
  check(fb && fb.weekXp === 40 && fb.streak === 1 && fb.lang === 'es' && fb.level === 'B2' && fb.badges >= 2, `stats visibles de Bob : ${JSON.stringify(fb)}`)
  check(fb && !('review' in fb) && !('xp' in fb) && !('email' in fb), 'seulement l’essentiel (pas d’erreurs, pas d’e-mail)')
  check(a.week.daysLeft >= 1 && a.week.daysLeft <= 7, `remise à zéro dans ${a.week.daysLeft} jour(s)`)

  console.log('\n=== Duels ===')
  check((await alice.call('POST', 'social/duel', { username: 'dave', lang: 'en', level: 'A1' })).data.error === 'not_friends', 'pas de duel avec un non-ami')
  check((await alice.call('POST', 'social/duel', { username: 'Bob.B', lang: 'es', level: 'Z9' })).data.error === 'invalid_duel', 'niveau invalide refusé')
  const created = (await alice.call('POST', 'social/duel', { username: 'Bob.B', lang: 'es', level: 'B2' })).data.duel
  check(created?.questions?.length === 10 && created.questions.every((q) => q.q && q.options && !('answer' in q)), 'duel créé : 10 questions, sans les réponses')
  const quiz = content('es').QUIZ.B2
  const good = created.questions.map((q) => quiz.find((x) => x.q === q.q).answer)
  const played = (await alice.call('POST', 'social/duel/answer', { id: created.id, answers: good, ms: 42000 })).data.duel
  check(played?.myScore === 10 && played.status === 'waiting' && played.theirScore === null, 'Alice : 10/10 calculé par le serveur, en attente de Bob')
  check((await alice.call('POST', 'social/duel/answer', { id: created.id, answers: good, ms: 1000 })).data.error === 'duel_played', 'impossible de rejouer le même duel')
  b = (await bob.call('GET', 'social')).data
  const bd = b.duels.find((d) => d.id === created.id)
  check(bd?.status === 'to_play' && bd.theirScore === null && bd.questions?.length === 10, 'Bob voit le défi, sans le score d’Alice')
  const bobAns = created.questions.map((q, i) => (i < 6 ? good[i] : (good[i] + 1) % q.options.length))
  const done = (await bob.call('POST', 'social/duel/answer', { id: created.id, answers: bobAns, ms: 30000 })).data.duel
  check(done?.status === 'done' && done.myScore === 6 && done.theirScore === 10 && done.result === 'lose', 'Bob : 6/10, il perd contre Alice')
  a = (await alice.call('GET', 'social')).data
  check(a.duels.find((d) => d.id === created.id)?.result === 'win', 'Alice voit sa victoire')
  check((await dave.call('POST', 'social/duel/answer', { id: created.id, answers: good, ms: 1000 })).data.error === 'duel_not_found', 'un tiers ne peut pas jouer ce duel')

  console.log('\n=== Sécurité et suppression ===')
  check((await alice.call('POST', 'social/request', { username: 'dave' }, { Origin: 'https://evil.example' })).status === 403, 'requête venant d’un autre site refusée (CSRF)')
  check((await client().call('GET', 'social')).status === 401, 'non connecté : accès refusé')
  a = (await alice.call('POST', 'social/remove', { username: 'carol' })).data
  check(!a.friends.some((f) => f.username === 'carol'), 'Alice retire Carol de ses amis')
  check((await carol.call('GET', 'social')).data.friends.length === 0, 'Carol ne voit plus Alice')

  console.log('\n=== Profil : sécurité, confidentialité, export ===')
  check((await bob.call('POST', 'account/password', { current: 'mauvais', next: 'bobautre12' })).data.error === 'bad_password', 'mot de passe actuel vérifié')
  const bobOther = client(); await bobOther.call('POST', 'login', { email: 'bob@example.test', password: 'motdepasse2' })
  check((await bob.call('POST', 'account/password', { current: 'motdepasse2', next: 'bobautre12' })).status === 200, 'changement de mot de passe')
  check((await bob.call('GET', 'me')).status === 200 && (await bobOther.call('GET', 'me')).status === 401, 'cet appareil reste connecté, les autres sont déconnectés')
  check((await bob.call('POST', 'account/email', { password: 'bobautre12', email: 'carol@example.test' })).data.error === 'email_taken', 'adresse déjà utilisée refusée')
  const nMails = mails.length
  const em = await bob.call('POST', 'account/email', { password: 'bobautre12', email: 'Bob.Nouveau@example.test' })
  await sleep(300)
  check(em.data.user?.email === 'bob.nouveau@example.test' && mails.length === nMails + 1 && mails.at(-1).to[0] === 'bob@example.test', 'changement d’e-mail, avis envoyé à l’ancienne adresse')
  check((await client().call('POST', 'login', { email: 'bob.nouveau@example.test', password: 'bobautre12' })).status === 200, 'connexion avec la nouvelle adresse')
  const ex = await bob.call('GET', 'account/export')
  check(ex.data.account?.email === 'bob.nouveau@example.test' && Array.isArray(ex.data.friends) && ex.data.progress, 'export des données du compte')
  await bob.call('PUT', 'progress', { progress: { xp: 500, days: { [today]: 40 }, lang: 'es', langLevels: { es: { level: 'B2', detected: 'B2' } }, profile: { hideStats: true, avatar: { fur: 'night', acc: 'crown' } } } })
  a = (await alice.call('GET', 'social')).data
  const hid = a.friends.find((f) => f.username === 'Bob.B')
  check(hid?.hidden === true && hid.weekXp === 0 && hid.level === null && hid.avatar?.fur === 'night', 'progression masquée : les amis voient seulement pseudo et avatar')
  check((await bob.call('GET', 'social')).data.me.weekXp === 40, 'Bob voit toujours ses propres statistiques')
  await bob.call('PUT', 'progress', { progress: { xp: 500, days: { [today]: 40 }, lang: 'es', langLevels: { es: { level: 'B2', detected: 'B2' } }, profile: { hideStats: false, avatar: { fur: 'night', acc: 'crown' } } } })

  console.log('\n=== Parcours synchronisé ===')
  await carol.call('PUT', 'progress', { progress: { path: { done: { 'a1-hello': 2 }, exams: [] } } })
  const merged = (await carol.call('PUT', 'progress', { progress: { path: { done: { 'a1-hello': 1, 'a1-family': 3 }, exams: ['en-A1', 'bad'] } } })).data.progress.path
  check(merged?.done?.['a1-hello'] === 2 && merged.done['a1-family'] === 3 && merged.exams.join() === 'en-A1' && JSON.stringify(merged.mocks) === '{}', `parcours fusionné entre appareils : ${JSON.stringify(merged)}`)

  await carol.call('PUT', 'progress', { progress: { profile: { starsEarned: 40, owned: ['acc:cowboy'], avatar: { fur: 'mint', acc: 'cowboy', outfit: 'jersey', bg: 'beach', frame: 'leaves' } } } })
  const pr2 = (await carol.call('PUT', 'progress', { progress: { profile: { starsEarned: 5, owned: ['bg:beach'], avatar: { fur: 'mint', acc: 'cowboy', outfit: 'jersey', bg: 'beach', frame: 'leaves' } } } })).data.progress.profile
  check(pr2.starsEarned === 40 && pr2.owned.join() === 'acc:cowboy,bg:beach' && pr2.avatar.outfit === 'jersey', `avatar et étoiles synchronisés : ${JSON.stringify({ s: pr2.starsEarned, o: pr2.owned, a: pr2.avatar })}`)

  console.log('\n=== Mesure d’audience et tableau de bord ===')
  const beacon = (body, ua = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148 Safari/604.1') =>
    fetch(`${BASE}/api/a`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'User-Agent': ua, 'X-Forwarded-For': '203.0.113.7' }, body: JSON.stringify(body) })
  check((await beacon({ t: 'view', app: true, installed: true, lang: 'es', ref: 'www.google.com', nav: 'fr' })).status === 204, 'visite enregistrée (204)')
  await beacon({ t: 'view', app: true, installed: true, lang: 'es' })
  await beacon({ t: 'view', lang: 'en' }, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0 Safari/537.36')
  await beacon({ t: 'view' }, 'Googlebot/2.1 (+http://www.google.com/bot.html)')
  await beacon({ t: 'time', s: 95 }); await beacon({ t: 'time', s: 5000 })
  await beacon({ t: 'section', id: 'cours' }); await beacon({ t: 'section', id: '<script>' })
  await beacon({ t: 'install' }); await beacon({ t: 'event', e: 'lesson' }); await beacon({ t: 'event', e: 'nimporte' })
  const admin = client()
  await admin.call('POST', 'register', { email: 'admin@example.test', password: 'adminadmin1' })
  check((await alice.call('GET', 'admin/stats')).status === 403, 'tableau de bord refusé à un compte non autorisé')
  check((await client().call('GET', 'admin/stats')).status === 401, 'tableau de bord refusé sans connexion')
  check((await admin.call('GET', 'me')).data.user?.admin === true, 'le compte administrateur est reconnu')
  const st = (await admin.call('GET', 'admin/stats?days=7')).data
  check(st.total?.visitors === 2 && st.total.views === 3, `visiteurs uniques 2, visites 3, robot ignoré (${st.total?.visitors}/${st.total?.views})`)
  check(st.total.time === 95 + 1800, 'temps à l’écran plafonné à 30 min par envoi')
  check(st.total.installs === 1 && st.total.installed_users === 1, 'installation et utilisateur depuis l’icône comptés')
  check(st.dist.os.some((x) => x.k === 'iOS') && st.dist.os.some((x) => x.k === 'Windows') && st.dist.referrer.some((x) => x.k === 'google.com'), 'appareils et provenance')
  check(st.dist.section.length === 1 && st.dist.event.length === 1, 'sections et événements inconnus ignorés')
  check(st.users.total >= 5 && st.learn && st.social.friendships >= 1, 'statistiques des comptes et de l’apprentissage')
  check(!JSON.stringify(st).includes('203.0.113.7') && !JSON.stringify(st).includes('@example.test'), 'aucune adresse IP ni e-mail dans les statistiques')

  // Interface : Alice voit la ligue et joue un duel depuis le site.
  console.log('\n=== Interface ===')
  const require = createRequire(import.meta.url)
  const { chromium, devices } = require('playwright')
  const br = await chromium.launch()
  const ctx = await br.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 })
  const [name, value] = alice.cookie.split('=')
  await ctx.addCookies([{ name, value, url: BASE }])
  await ctx.addInitScript(() => { if (!localStorage.getItem('linguaflow:v1')) localStorage.setItem('linguaflow:v1', JSON.stringify({ profile: { onboarded: true, tourDone: true, checklistHidden: true } })) })
  const p = await ctx.newPage()
  const errs = []; p.on('pageerror', (e) => errs.push(e.message))
  await p.goto(`${BASE}/?app=0&amis=1`, { waitUntil: 'networkidle' })
  await p.waitForTimeout(1800)
  check(await p.locator('[data-league]').getByText('@Bob.B').isVisible(), 'la ligue affiche @Bob.B')
  check(new URL(p.url()).searchParams.get('amis') === null, 'le paramètre ?amis est retiré de l’adresse')
  await p.locator('[data-league] button[aria-label="Actions pour @Bob.B"]').click()
  await p.getByRole('button', { name: 'Défier en duel' }).click()
  await p.waitForTimeout(700); await p.screenshot({ path: (process.env.SHOTS || '/tmp/') + 'duel-setup.png' })
  await p.getByRole('button', { name: 'Lancer le duel' }).click()
  for (let i = 0; i < 10; i++) { await p.locator('[role=dialog] .grid button').first().click(); await p.waitForTimeout(80) }
  await p.waitForTimeout(800)
  check(await p.getByRole('dialog').getByText('Score envoyé !').isVisible(), 'duel joué depuis l’interface')
  await p.screenshot({ path: (process.env.SHOTS || '/tmp/') + 'amis-duel.png' })
  await p.getByRole('dialog').getByRole('button', { name: 'Fermer' }).click()
  await p.waitForTimeout(800)
  check(await p.getByText('en attente de @Bob.B').first().isVisible(), 'le duel apparaît « en attente » dans la liste')
  await p.screenshot({ path: (process.env.SHOTS || '/tmp/') + 'amis-ligue.png', fullPage: false })

  // Mot de passe oublié depuis l'interface, puis lien de l'e-mail.
  const ctx2 = await br.newContext({ viewport: { width: 1280, height: 900 } })
  await ctx2.addInitScript(() => { if (!localStorage.getItem('linguaflow:v1')) localStorage.setItem('linguaflow:v1', JSON.stringify({ profile: { onboarded: true, tourDone: true, checklistHidden: true } })) })
  const q = await ctx2.newPage(); q.on('pageerror', (e) => errs.push(e.message))
  await q.goto(`${BASE}/?app=0`, { waitUntil: 'networkidle' })
  await q.getByRole('button', { name: 'Se connecter ou créer un compte' }).first().click()
  await q.getByRole('tab', { name: 'Se connecter' }).click()
  await q.getByRole('button', { name: 'Mot de passe oublié ?' }).click()
  await q.getByLabel('Adresse e-mail').fill('bob.nouveau@example.test')
  const before = mails.length
  await q.getByRole('button', { name: 'Envoyer le lien' }).click()
  await q.waitForTimeout(800)
  check(await q.getByText('Vérifiez votre boîte de réception').isVisible() && mails.length === before + 1, 'demande depuis l’interface : e-mail envoyé')
  const link = /(http\S+reset=[A-Za-z0-9_-]+)/.exec(mails.at(-1).text)?.[1]
  const q2 = await (await br.newContext({ viewport: { width: 390, height: 844 } })).newPage(); q2.on('pageerror', (e) => errs.push(e.message))
  await q2.goto(link, { waitUntil: 'networkidle' })
  await q2.waitForTimeout(600)
  check(await q2.getByRole('heading', { name: /Nouveau mot de passe/ }).isVisible() && !q2.url().includes('reset='), 'le lien ouvre le choix du mot de passe (jeton retiré de l’adresse)')
  await q2.screenshot({ path: (process.env.SHOTS || '/tmp/') + 'reset.png' })
  await q2.locator('#acc-newpass').fill('bobnouveau1')
  await q2.getByRole('button', { name: 'Enregistrer et me connecter' }).click()
  await q2.waitForTimeout(1200)
  check(await q2.getByText('bob.nouveau@example.test').first().isVisible(), 'Bob est connecté avec son nouveau mot de passe')
  // Affichage de la section Amis (connecté, avec amis et duels) sur toutes les largeurs.
  const { audit } = require('./check-ui.cjs')
  for (const w of [320, 360, 390, 768, 1280]) {
    for (const app of [0, 1]) {
      const c = await br.newContext({ viewport: { width: w, height: 800 }, isMobile: w < 768, hasTouch: w < 768, reducedMotion: 'reduce' })
      await c.addCookies([{ name, value, url: BASE }])
      await c.addInitScript(() => { if (!localStorage.getItem('linguaflow:v1')) localStorage.setItem('linguaflow:v1', JSON.stringify({ profile: { onboarded: true, tourDone: true, checklistHidden: true }, badgesSeen: ['premiers-pas', 'xp-100', 'lecon-1'] })) })
      const pg = await c.newPage(); pg.on('pageerror', (e) => errs.push(e.message))
      await pg.goto(`${BASE}/?app=${app}&amis=1`, { waitUntil: 'networkidle' })
      await pg.waitForTimeout(1800)
      await pg.locator('[data-league] button[aria-expanded]').first().click()
      await pg.waitForTimeout(300)
      // (les annonces de badge, temporaires, sont ignorées)
      const mine = (await pg.evaluate(audit)).filter((x) => !/badge/i.test(x))
      check(!mine.length, `affichage des amis ${app ? 'application' : 'site'} ${w}px${mine.length ? ' : ' + mine.slice(0, 3).join(' ; ') : ''}`)
      await c.close()
    }
  }
  check(!errs.length, `aucune erreur JavaScript ${errs.join(' | ')}`)
  await br.close()
} catch (e) {
  console.error(e); fails++
} finally {
  srv.kill(); mailServer.close()
  if (fails) console.log(srvLog.split('\n').slice(-15).join('\n'))
  console.log(fails ? `\n✗ ${fails} échec(s)` : '\nTous les tests des comptes et des amis réussissent.')
  process.exit(fails ? 1 : 0)
}
