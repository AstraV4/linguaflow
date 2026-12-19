// Parcours : joue une vraie séance dans le navigateur (paires, QCM, banque de mots, écoute, parole),
// vérifie le « Vérifier » / « Continuer », la perte d'un cœur, la reprise de l'erreur et l'avancement.
// Lancer le site (PORT=8099) puis : node scripts/test-path.cjs [url]
const { chromium, devices } = require('playwright')
const BASE = process.argv[2] || 'http://localhost:8099/'
let fails = 0
const check = (ok, m) => { console.log(ok ? '  ✓' : '  ✗', m); if (!ok) fails++ }
const toks = (s) => String(s).replace(/[.!?]+$/, '').replace(/,/g, '').split(/\s+/).filter(Boolean)

async function solve(p, { wrong = false } = {}) {
  const ex = await p.evaluate(() => window.__lfEx)
  if (process.env.DEBUG) console.log('   →', ex.type, wrong ? '(erreur volontaire)' : '', ex.answer || '')
  const dlg = p.locator('[data-session]')
  if (ex.type === 'match') {
    for (const [en, fr] of ex.pairs) {
      await dlg.getByRole('button', { name: en, exact: true }).click()
      await dlg.getByRole('button', { name: fr, exact: true }).click()
    }
    await p.waitForTimeout(500)
  } else if (ex.type === 'choice' || ex.type === 'blank' || ex.type === 'read') {
    const opt = wrong ? ex.options.find((o) => o !== ex.answer) : ex.answer
    await dlg.locator(ex.type === 'blank' ? '.grid button' : '[role=radio]').filter({ hasText: new RegExp(`^${opt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }).first().click()
  } else if (ex.type === 'build' || ex.type === 'listen') {
    if (ex.type === 'listen' && ex.typed) {
      await dlg.locator('textarea').fill(wrong ? 'nothing at all' : ex.answer)
    } else {
      const used = new Set()
      const words = wrong ? [ex.bank[ex.bank.length - 1]] : toks(ex.answer)
      for (const w of words) {
        const i = ex.bank.findIndex((b, k) => b === w && !used.has(k)); used.add(i)
        await dlg.locator('[aria-label="Mots disponibles"] button').nth(i).click()
      }
    }
  } else if (ex.type === 'speak') {
    await dlg.getByRole('button', { name: 'Je ne peux pas parler maintenant' }).click()
    await dlg.locator('[data-check]').click()
    return ex
  }
  if (ex.type !== 'match') await dlg.locator('[data-check]').click()
  await p.waitForTimeout(150)
  try { await dlg.locator('[data-check]').click({ timeout: 4000 }) } catch (e) {
    console.log('   ! état :', await p.evaluate(() => ({ ex: window.__lfEx?.type, pairsLeft: [...document.querySelectorAll('[data-session] .grid button')].filter((b) => !/text-muted/.test(b.className)).map((b) => b.textContent), status: document.querySelector('[data-session] [role=status]')?.textContent, checks: document.querySelectorAll('[data-check]').length })))
    console.log(String(e.message).split('\n').slice(-6).join('\n'))
    throw e
  }
  await p.waitForTimeout(200)
  return ex
}

;(async () => {
  const b = await chromium.launch()
  for (const [name, dev, app, lang] of [['application', devices['iPhone 13'], 1, 'en'], ['site ordinateur', { viewport: { width: 1280, height: 900 } }, 0, 'en'], ['application en espagnol', devices['iPhone 13'], 1, 'es']]) {
    console.log(`\n=== ${name} ===`)
    const ctx = await b.newContext({ ...dev, deviceScaleFactor: 1, reducedMotion: 'reduce' })
    await ctx.addInitScript((lang) => {
      if (!localStorage.getItem('linguaflow:v1')) localStorage.setItem('linguaflow:v1', JSON.stringify({ lang, profile: { onboarded: true, tourDone: true, checklistHidden: true, starsEarned: 12 } }))
      HTMLMediaElement.prototype.play = function () { setTimeout(() => this.dispatchEvent(new Event('ended')), 1); return Promise.resolve() }
      window.__vib = []; navigator.vibrate = (p) => { window.__vib.push(p); return true }
    }, lang)
    const p = await ctx.newPage()
    const errs = []; p.on('pageerror', (e) => errs.push(e.message))
    await p.goto(BASE + `?app=${app}`, { waitUntil: 'networkidle' })
    if (app) {
      check(await p.locator('[data-path-card]').isVisible(), 'accueil : carte « Ton parcours »')
      check(!(await p.getByText('Passe au niveau suivant').isVisible().catch(() => false)), 'plus de message « Passe au niveau suivant »')
      await p.locator('[data-path-card] button').click(); await p.waitForTimeout(500)
    } else {
      await p.evaluate(() => document.getElementById('cours').scrollIntoView()); await p.waitForTimeout(600)
    }
    const path = p.locator('[data-path]').filter({ visible: true }).first()
    check(await path.isVisible(), 'le parcours s’affiche dans Cours')
    check(await path.locator('[data-node=current]').count() === 1, 'une seule séance « Commencer »')
    check(await path.locator('[data-unit]').count() === 8, '8 unités en A1')
    check(await path.getByRole('tab', { name: 'A2' }).locator('svg').count() === 1, 'A2 verrouillé au départ')
    await path.locator('[data-continue-path]').click(); await p.waitForTimeout(500)
    check(await p.locator('[data-session]').isVisible(), 'la séance s’ouvre en plein écran')
    check(await p.locator('[data-check]').count() === 0, 'exercice de paires : pas de bouton « Vérifier » avant la fin')

    // On fait une erreur volontaire sur le premier exercice possible, puis on réussit tout.
    let erred = false, n = 0
    while (await p.locator('[data-session]').isVisible() && !(await p.locator('[data-session-end]').isVisible()) && n < 40) {
      const ex = await p.evaluate(() => window.__lfEx)
      const wrong = !erred && ['choice', 'blank', 'build'].includes(ex.type)
      await solve(p, { wrong })
      if (wrong) {
        erred = true
        const hearts = await p.locator('[data-session]').getByLabel(/cœurs/).textContent()
        check(hearts.trim() === '4', `une erreur coûte un cœur (${hearts.trim()} restants)`)
      }
      n++
    }
    if (errs.length) console.log('   ! erreurs :', errs.slice(0, 3))
    check(await p.locator('[data-session-end]').isVisible(), `bilan de fin de séance (${n} exercices joués, erreur reprise en fin de séance)`)
    check(await p.locator('[data-session-end]').getByText(/Précision/).isVisible(), 'bilan : XP, précision, temps')
    await p.screenshot({ path: (process.env.SHOTS || '/tmp/') + `path-end-${app}.png` })
    await p.locator('[data-continue]').click(); await p.waitForTimeout(600)
    const st = await p.evaluate(() => JSON.parse(localStorage.getItem('linguaflow:v1')).path)
    const first = lang === 'es' ? 'es-a1-hola' : 'a1-hello'
    check(st?.done?.[first] === 1, `séance enregistrée : ${JSON.stringify(st?.done)}`)
    const prof = await p.evaluate(() => JSON.parse(localStorage.getItem('linguaflow:v1')).profile)
    check(prof.starsEarned >= 13, `étoiles gagnées en fin de séance (${prof.starsEarned})`)
    check(prof.quests?.counts?.sessions === 1 && prof.quests.counts.combo >= 3, `quêtes : séance et série comptées (${JSON.stringify(prof.quests?.counts)})`)
    check((await p.evaluate(() => window.__vib.length)) >= 10, 'vibrations à chaque réponse et en fin de séance')
    check(await path.locator('[data-node=done]').count() === 1, 'la première pastille est cochée, la suivante devient « Commencer »')
    await p.screenshot({ path: (process.env.SHOTS || '/tmp/') + `path-${app}.png` })
    if (app && lang === 'en') {
      // Proposition d'installation (forcée ici) : au-dessus de la barre d'onglets, mode d'emploi sur iPhone.
      await p.evaluate(() => sessionStorage.setItem('lf:install-force', '1'))
      await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(1200)
      const banner = p.locator('[data-install-banner]')
      check(await banner.isVisible(), 'bandeau « Installe LinguaFlow » affiché')
      const [bb, nb] = await Promise.all([banner.boundingBox(), p.locator('nav[aria-label=Navigation]').boundingBox()])
      check(bb.y + bb.height <= nb.y + 1, 'le bandeau ne cache pas la barre d’onglets')
      await banner.getByRole('button', { name: 'Installer' }).click(); await p.waitForTimeout(500)
      check(await p.getByRole('dialog', { name: 'Installer LinguaFlow' }).getByText('Sur l’écran d’accueil').isVisible(), 'iPhone : mode d’emploi « Partager » puis « Sur l’écran d’accueil »')
      await p.screenshot({ path: (process.env.SHOTS || '/tmp/') + 'install-ios.png' })
      await p.getByRole('button', { name: 'J’ai compris' }).click(); await p.waitForTimeout(400)
      await p.evaluate(() => sessionStorage.removeItem('lf:install-force'))
    }
    if (!app && lang === 'en') {
      // Histoire : on ouvre la 1re histoire (unités 1 à 4 marquées faites), on la lit puis on répond.
      await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('linguaflow:v1')); s.path = { done: { 'a1-hello': 5, 'a1-family': 5, 'a1-food': 5, 'a1-home': 5 }, exams: [], mocks: {} }; localStorage.setItem('linguaflow:v1', JSON.stringify(s)) })
      await p.reload({ waitUntil: 'networkidle' }); await p.evaluate(() => document.getElementById('cours').scrollIntoView()); await p.waitForTimeout(700)
      await p.locator('[data-story-card="st-en-a1-cat"]').click(); await p.waitForTimeout(400)
      check(await p.locator('[data-story]').isVisible(), 'histoire ouverte en plein écran')
      for (let k = 0; k < 8; k++) { await p.locator('[data-story-next]').click(); await p.waitForTimeout(120) }
      let q = 0
      while (await p.locator('[data-session]').isVisible() && !(await p.locator('[data-session-end]').isVisible()) && q < 10) { await solve(p); q++ }
      check(q === 3 && await p.locator('[data-session-end]').isVisible(), 'histoire lue puis 3 questions de compréhension')
      await p.locator('[data-continue]').click(); await p.waitForTimeout(500)
      const st2 = await p.evaluate(() => JSON.parse(localStorage.getItem('linguaflow:v1')).path)
      check(st2.done['st-en-a1-cat'] === 1, 'histoire enregistrée comme lue')
      // Examen blanc : chronomètre, 20 exercices, score par partie.
      await p.locator('[data-mock-start]').click(); await p.waitForTimeout(500)
      check(await p.locator('[data-timer]').isVisible(), 'examen blanc : chronomètre affiché')
      let m = 0
      while (await p.locator('[data-session]').isVisible() && !(await p.locator('[data-session-end]').isVisible()) && m < 25) { await solve(p); m++ }
      check(m === 20 && await p.locator('[data-mock-result]').isVisible(), `examen blanc terminé (${m} exercices), score par partie`)
      await p.screenshot({ path: (process.env.SHOTS || '/tmp/') + 'mock-end.png' })
      await p.locator('[data-continue]').click(); await p.waitForTimeout(500)
      const st3 = await p.evaluate(() => JSON.parse(localStorage.getItem('linguaflow:v1')).path)
      check(st3.mocks['en-A1'] === 100, `meilleur score enregistré (${st3.mocks['en-A1']}/100)`)
    }
    if (app && lang === 'es') {
      // Boutique de l'avatar : achat d'un objet avec les étoiles gagnées.
      await p.locator('nav[aria-label=Navigation] button', { hasText: 'Profil' }).click(); await p.waitForTimeout(600)
      await p.getByRole('button', { name: 'Modifier mon avatar' }).first().click(); await p.waitForTimeout(500)
      await p.getByRole('tab', { name: 'Chapeaux' }).click()
      await p.locator('[data-item="acc:beanie"]').click()
      await p.locator('[data-buy]').click(); await p.waitForTimeout(200)
      await p.getByRole('button', { name: 'Enregistrer' }).click(); await p.waitForTimeout(400)
      const pr = await p.evaluate(() => JSON.parse(localStorage.getItem('linguaflow:v1')).profile)
      check(pr.owned.includes('acc:beanie') && pr.avatar.acc === 'beanie', 'boutique : bonnet acheté et porté')
      await p.screenshot({ path: (process.env.SHOTS || '/tmp/') + 'avatar-profil.png' })
    }
    check(!errs.length, `aucune erreur JavaScript ${errs.join(' | ')}`)
    await ctx.close()
  }
  await b.close()
  console.log(fails ? `\n✗ ${fails} échec(s)` : '\nTous les tests du parcours réussissent.')
  process.exit(fails ? 1 : 0)
})()
