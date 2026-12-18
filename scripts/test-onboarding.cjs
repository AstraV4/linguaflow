// Première visite : accueil guidé par Flo, test de niveau, visite des onglets (application), liste « Premiers pas ».
// Lancer le site (PORT=8099) puis : node scripts/test-onboarding.cjs [url]
const { chromium, devices } = require('playwright')
const BASE = process.argv[2] || 'http://localhost:8099/'
const out = process.env.SHOTS || require('os').tmpdir() + '/'
let fails = 0
const check = (ok, m) => { console.log(ok ? '  ✓' : '  ✗', m); if (!ok) fails++ }
;(async () => {
  const b = await chromium.launch()
  for (const [mode, dev] of [['site', devices['iPhone 13']], ['app', devices['iPhone 13']], ['site ordinateur', { viewport: { width: 1280, height: 860 } }]]) {
    console.log(`\n=== ${mode} ===`)
    const ctx = await b.newContext({ ...dev, deviceScaleFactor: 1 })
    await ctx.addInitScript(() => { HTMLMediaElement.prototype.play = function () { setTimeout(() => this.dispatchEvent(new Event('ended')), 5); return Promise.resolve() } })
    const p = await ctx.newPage()
    const errs = []; p.on('pageerror', (e) => errs.push(e.message))
    await p.goto(BASE + (mode === 'app' ? '?app=1' : '?app=0'), { waitUntil: 'networkidle' })
    const dlg = p.getByRole('dialog', { name: /Salut, moi c’est Flo/ })
    await dlg.waitFor({ timeout: 5000 }).catch(() => {})
    check(await dlg.isVisible(), 'l’accueil de Flo s’ouvre à la première visite')
    await p.screenshot({ path: `${out}onb-${mode}-1.png` })
    await p.getByRole('dialog').getByRole('button', { name: /C’est parti/ }).click()
    // Choix de la langue : l'application passe à l'espagnol, le site reste en anglais.
    const es = mode === 'app'
    check(await p.getByRole('dialog').getByRole('heading', { name: /Quelle langue veux-tu apprendre/ }).isVisible(), 'étape du choix de la langue')
    if (es) await p.getByRole('dialog').getByRole('button', { name: /Espagnol/ }).click()
    await p.getByRole('dialog').getByRole('button', { name: 'Continuer', exact: true }).click()
    check(await p.getByRole('dialog').getByRole('heading', { name: es ? /apprends-tu l’espagnol/ : /apprends-tu l’anglais/ }).isVisible(), `question adaptée à la langue (${es ? 'espagnol' : 'anglais'})`)
    check(await p.getByRole('dialog').getByRole('button', { name: 'Continuer', exact: true }).isDisabled(), 'objectif obligatoire avant de continuer')
    await p.getByRole('dialog').getByRole('button', { name: /Voyager/ }).click()
    await p.getByRole('dialog').getByRole('button', { name: 'Continuer', exact: true }).click()
    await p.getByRole('dialog').getByRole('button', { name: /15 minutes/ }).click()
    await p.getByRole('dialog').getByRole('button', { name: 'Continuer', exact: true }).click()
    await p.screenshot({ path: `${out}onb-${mode}-3.png` })
    // Test de niveau depuis l'accueil, puis retour au plan
    await p.getByRole('dialog').getByRole('button', { name: /Faire le test/ }).click(); await p.waitForTimeout(500)
    await p.getByRole('button', { name: /Commencer le test/ }).click()
    for (let i = 0; i < 5; i++) {
      await p.waitForTimeout(400)
      await p.locator('[role=dialog] button:not([aria-label]):not([disabled])').filter({ hasNotText: /Commencer|Débloquer|S’entraîner/ }).first().click().catch(() => {})
      await p.waitForTimeout(900)
    }
    await p.getByRole('button', { name: /Débloquer mon parcours/ }).click({ timeout: 8000 })
    await p.waitForTimeout(800)
    const plan = p.getByRole('dialog', { name: /Ton parcours est prêt/ })
    check(await plan.isVisible().catch(() => false), 'après le test, retour sur « Ton parcours est prêt »')
    const st = await p.evaluate(() => JSON.parse(localStorage.getItem('linguaflow:v1')))
    const det = es ? st.langLevels?.es?.detected : st.detected
    check(st.lang === (es ? 'es' : 'en') && !!det && ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(det), `langue ${st.lang}, niveau détecté par le test : ${det}`)
    await p.screenshot({ path: `${out}onb-${mode}-plan.png` })
    await p.getByRole('dialog').getByRole('button', { name: /Commencer ma première leçon/ }).click(); await p.waitForTimeout(800)
    let s2 = await p.evaluate(() => JSON.parse(localStorage.getItem('linguaflow:v1')).profile)
    check(s2.onboarded && s2.goal === 'travel' && s2.minutes === 15, `profil enregistré : ${JSON.stringify({ goal: s2.goal, minutes: s2.minutes })}`)
    if (mode === 'app') {
      const tour = p.getByRole('dialog', { name: /Visite de l’application/ })
      check(await tour.isVisible(), 'la visite des onglets démarre')
      await p.screenshot({ path: `${out}onb-app-tour.png` })
      for (let i = 0; i < 5; i++) { await p.getByRole('button', { name: /Suivant|J’ai compris/ }).click(); await p.waitForTimeout(300) }
      await p.waitForTimeout(900)
      check(!(await tour.isVisible().catch(() => false)), 'visite terminée')
    }
    await p.waitForTimeout(800)
    // Anglais : la première séance du parcours s'ouvre ; espagnol : la première leçon.
    const session = await p.locator('[data-session]').isVisible().catch(() => false)
    const opened = await p.locator('article button[aria-expanded=true]').filter({ visible: true }).count()
    check(es ? opened === 1 : session, es ? 'la première leçon s’ouvre' : 'la première séance du parcours s’ouvre')
    if (session) { await p.getByRole('button', { name: 'Quitter la séance' }).click(); await p.waitForTimeout(500) }
    if (es) check(await p.locator('article button[aria-expanded=true]').filter({ visible: true }).first().evaluate((b) => /[áéíóúñ¿¡]/i.test(b.closest('article').textContent)).catch(() => false), 'la leçon ouverte est une leçon d’espagnol')
    await p.screenshot({ path: `${out}onb-${mode}-lesson.png` })
    // Liste « Premiers pas »
    if (mode === 'app') await p.locator('nav[aria-label=Navigation] button', { hasText: 'Accueil' }).click()
    else await p.locator('[data-checklist] button[aria-expanded]').click()
    await p.waitForTimeout(500)
    const txt = await p.locator('[data-checklist]').filter({ visible: true }).first().innerText()
    check(/Préparer mon parcours/.test(txt) && /1\/[45]/.test(txt), `liste « Premiers pas » : ${txt.match(/\d\/\d/)?.[0]}`)
    check(await p.evaluate(() => getComputedStyle(document.body).overflow) !== 'hidden', 'la page défile à nouveau (aucun voile resté ouvert)')
    await p.screenshot({ path: `${out}onb-${mode}-checklist.png` })
    // Rechargement : l'accueil ne revient pas
    await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(1200)
    check(!(await p.getByRole('dialog', { name: /Salut, moi c’est Flo/ }).isVisible().catch(() => false)), 'l’accueil ne réapparaît pas')
    check(errs.length === 0, `aucune erreur JavaScript ${errs.join(' | ')}`)
    await ctx.close()
  }
  // Un apprenant existant ne voit pas l'accueil
  const ctx = await b.newContext({ ...devices['iPhone 13'] })
  await ctx.addInitScript(() => localStorage.setItem('linguaflow:v1', JSON.stringify({ xp: 120, level: 'B1', lessonsDone: ['A1-la-famille'] })))
  const p = await ctx.newPage(); await p.goto(BASE + '?app=1', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500)
  console.log('\n=== apprenant existant ===')
  check(!(await p.getByRole('dialog').isVisible().catch(() => false)), 'pas d’accueil ni de visite pour un apprenant qui a déjà progressé')
  await b.close()
  console.log(fails ? `\n${fails} échec(s)` : '\nTous les tests de l’accueil réussissent.'); process.exit(fails ? 1 : 0)
})()
