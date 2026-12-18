// Tests de bout en bout (Playwright) : prononciation, dialogues, rejouer avec Flo, badges, révision.
// Voix et micro simulés. Lancer le site (npm start, PORT=8099) puis : node scripts/test-e2e.mjs [url]
import { createRequire } from 'module'
const require = createRequire(import.meta.url)
const { chromium, devices } = require('playwright')
const { PRON_LESSONS } = await import(new URL('../src/data/pronunciation.js', import.meta.url).href)
const { DIALOGUES } = await import(new URL('../src/data/dialogues.js', import.meta.url).href)
const out = process.env.SHOTS || require('os').tmpdir() + '/'
const BASE = process.argv[2] || 'http://localhost:8099/'
let fails = 0
const check = (ok, msg) => { console.log(ok ? '  ✓' : '  ✗', msg); if (!ok) fails++ }

// Voix simulée : on note ce qui est dit, et la lecture se termine aussitôt. Micro simulé : il « entend » window.__heard.
const MOCKS = () => {
  // Utilisateur ayant déjà fait l'accueil (testé à part : scripts/test-onboarding.cjs).
  if (!localStorage.getItem('linguaflow:v1')) localStorage.setItem('linguaflow:v1', JSON.stringify({ profile: { onboarded: true, tourDone: true, checklistHidden: true } }))
  window.__said = []
  window.__missing = []
  // Voix enregistrées : on note le texte lu, et la lecture du fichier se termine aussitôt.
  window.addEventListener('lf:spoken', (e) => {
    if (e.detail.via === 'recording') window.__said.push(e.detail.text)
    if (e.detail.via === 'browser') { window.__missing.push(e.detail.text); const m = JSON.parse(sessionStorage.getItem('__missing') || '[]'); m.push(e.detail.text); sessionStorage.setItem('__missing', JSON.stringify(m)) }
  })
  HTMLMediaElement.prototype.play = function () { setTimeout(() => this.dispatchEvent(new Event('ended')), 30); return Promise.resolve() }
  const synth = { speaking: false, pending: false, paused: false, getVoices: () => [], cancel() {}, pause() {}, resume() {}, onvoiceschanged: null,
    speak(u) { window.__said.push(u.text.replace(/\s+/g, ' ').trim()); setTimeout(() => { u.onstart && u.onstart(); setTimeout(() => u.onend && u.onend(), 30) }, 5) } }
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true })
  window.SpeechSynthesisUtterance = function (t) { this.text = t }
  window.__heard = null
  window.webkitSpeechRecognition = window.SpeechRecognition = class {
    start() { setTimeout(() => { const t = window.__heard ?? ''; this.onresult && this.onresult({ results: [Object.assign([{ transcript: t }], { isFinal: true })] }) }, 50) }
    stop() {} abort() {}
  }
}

const b = await chromium.launch()
for (const [mode, dev] of [['site', { viewport: { width: 1280, height: 900 } }], ['app', devices['iPhone 13']]]) {
  console.log(`\n=== ${mode} ===`)
  const ctx = await b.newContext({ ...dev, deviceScaleFactor: 1 })
  await ctx.addInitScript(MOCKS)
  const p = await ctx.newPage()
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/401|Failed to load resource/.test(m.text()) && errs.push(m.text()))
  await p.goto(BASE + (mode === 'app' ? '?app=1' : '?app=0'), { waitUntil: 'networkidle' })
  await p.waitForTimeout(800)
  const store = () => p.evaluate(() => JSON.parse(localStorage.getItem('linguaflow:v1') || '{}'))
  const root = mode === 'app' ? p.locator('[role=region]:not([hidden])') : p.locator('body')
  if (mode === 'app') {
    await p.locator('nav[aria-label=Navigation] button', { hasText: 'Cours' }).click(); await p.waitForTimeout(400)
    await root.getByRole('tab', { name: 'Prononciation' }).click(); await p.waitForTimeout(400)
  } else { await p.evaluate(() => document.getElementById('prononciation').scrollIntoView()); await p.waitForTimeout(500) }

  // ---- Prononciation : leçon « th » de think
  const L = PRON_LESSONS.find((l) => l.id === 'th-sourd')
  const pron = p.locator('#prononciation')
  check(await pron.getByRole('button', { name: new RegExp(L.title.replace(/[«»]/g, '.')) }).count() === 1, 'la carte de la leçon s’affiche')
  await pron.getByRole('button', { name: new RegExp(L.title.replace(/[«»]/g, '.')) }).click(); await p.waitForTimeout(500)
  await pron.getByRole('button', { name: /think \/θɪŋk\// }).first().click(); await p.waitForTimeout(100)
  check((await p.evaluate(() => window.__said)).includes('think'), 'un mot touché est prononcé')
  await pron.getByRole('tab', { name: 'Reconnaître' }).click(); await p.waitForTimeout(300)
  const items = pron.locator('ol > li')
  const nQ = await items.count()
  check(nQ === L.pairs.length + L.quiz.length, `${nQ} questions dans le test d’écoute`)
  const xp0 = (await store()).xp || 0
  for (let i = 0; i < nQ; i++) {
    const li = items.nth(i)
    const say = li.getByRole('button', { name: 'Écouter la question' })
    let answer
    if (await say.count()) { await p.evaluate(() => (window.__said = [])); await say.click(); await p.waitForTimeout(80); answer = (await p.evaluate(() => window.__said)).at(-1) }
    else answer = L.quiz[i - L.pairs.length].o[L.quiz[i - L.pairs.length].a]
    await li.getByRole('button', { name: answer, exact: true }).click(); await p.waitForTimeout(80)
  }
  await p.waitForTimeout(1200)
  let s = await store()
  check(s.pronDone?.includes('th-sourd'), 'leçon de prononciation validée et enregistrée')
  check((s.xp || 0) - xp0 === nQ * 5 + 10, `XP gagnés : ${(s.xp || 0) - xp0} (attendu ${nQ * 5 + 10})`)
  // Parler : reconnaissance simulée
  await pron.getByRole('tab', { name: 'Parler' }).click(); await p.waitForTimeout(300)
  await p.evaluate(() => (window.__heard = 'think'))
  await pron.getByRole('button', { name: 'Parler', exact: true }).click(); await p.waitForTimeout(400)
  check(/Bien prononcé/.test(await pron.locator('[role=status]').first().innerText()), 'mot bien prononcé reconnu')
  await p.evaluate(() => (window.__heard = 'sink'))
  await pron.getByRole('button', { name: 'Parler', exact: true }).click(); await p.waitForTimeout(400)
  check(/Presque/.test(await pron.locator('[role=status]').first().innerText()), 'mot mal prononcé signalé')
  await p.screenshot({ path: out + `e2e-${mode}-pron.png` })
  // Une erreur au test d'écoute part en révision
  await pron.getByRole('tab', { name: 'Reconnaître' }).click(); await p.waitForTimeout(200)
  if (await pron.getByRole('button', { name: 'Recommencer' }).count()) { await pron.getByRole('button', { name: 'Recommencer' }).click(); await p.waitForTimeout(200) }
  const li0 = pron.locator('ol > li').first()
  await p.evaluate(() => (window.__said = [])); await li0.getByRole('button', { name: 'Écouter la question' }).click(); await p.waitForTimeout(80)
  const said = (await p.evaluate(() => window.__said)).at(-1)
  await li0.getByRole('button', { name: L.pairs[0].find((w) => w !== said), exact: true }).click(); await p.waitForTimeout(300)
  s = await store()
  check(!!s.review?.['P:th-sourd:0'], 'erreur de prononciation ajoutée à la révision')

  // ---- Dialogues
  if (mode === 'app') { await root.getByRole('tab', { name: 'Dialogues' }).click(); await p.waitForTimeout(400) }
  else { await p.evaluate(() => document.getElementById('dialogues').scrollIntoView()); await p.waitForTimeout(500) }
  const dlg = p.locator('#dialogues')
  const D = DIALOGUES.find((d) => d.id === 'cafe-order')
  await dlg.getByRole('button', { name: /Au café/ }).first().click(); await p.waitForTimeout(500)
  await p.evaluate(() => (window.__said = []))
  await dlg.getByRole('button', { name: /Écouter tout/ }).click()
  await p.waitForTimeout(D.lines.length * 450 + 800)
  const saidAll = await p.evaluate(() => window.__said)
  check(saidAll.length === D.lines.length && saidAll.every((t, i) => t === D.lines[i][1]), `« Écouter tout » lit les ${D.lines.length} répliques dans l’ordre (${saidAll.length})`)
  await dlg.getByRole('button', { name: 'Traduction' }).click(); await p.waitForTimeout(150)
  check(await dlg.getByText(D.lines[0][2]).count() === 1, 'la traduction s’affiche')
  await dlg.getByRole('button', { name: 'Écoute seule' }).click(); await p.waitForTimeout(150)
  check(await dlg.getByRole('button', { name: 'Toucher pour révéler' }).count() === D.lines.length, 'mode écoute seule : texte masqué')
  await dlg.getByRole('button', { name: 'Toucher pour révéler' }).first().click()
  check(await dlg.getByRole('button', { name: 'Toucher pour révéler' }).count() === D.lines.length - 1, 'une réplique se révèle au toucher')
  for (const q of D.questions) await dlg.locator('li', { hasText: q.q }).getByRole('button', { name: q.o[q.a], exact: true }).click()
  await p.waitForTimeout(1200)
  s = await store()
  check(s.dialoguesDone?.includes('cafe-order'), 'dialogue validé et enregistré')
  await p.screenshot({ path: out + `e2e-${mode}-dialogue.png` })
  // Rejouer avec Flo
  await dlg.getByRole('button', { name: /Rejouer avec Flo/ }).click(); await p.waitForTimeout(1500)
  const coach = await p.locator('#labo').innerText().catch(() => '')
  check(/Commander une boisson et payer/.test(coach) && /Hi! What can I get you\?/.test(coach), 'le coach s’ouvre sur la scène du dialogue')
  await p.screenshot({ path: out + `e2e-${mode}-roleplay.png` })

  // ---- Badges et célébration
  const toastSeen = await p.locator('[role=status]', { hasText: /Nouveau badge|Badges débloqués|Niveau supérieur/ }).count()
  s = await store()
  check((s.badgesSeen || []).includes('pron-1') && (s.badgesSeen || []).includes('dialogue-1'), `badges enregistrés : ${(s.badgesSeen || []).join(', ')}`)
  console.log('  (toast visible au moment du contrôle :', toastSeen, ')')
  if (mode === 'app') { await p.locator('nav[aria-label=Navigation] button', { hasText: 'Profil' }).click(); await p.waitForTimeout(800) }
  else { await p.evaluate(() => document.getElementById('progression').scrollIntoView()); await p.waitForTimeout(1200) }
  const prof = await p.locator('body').innerText()
  check(/niveau \d+/i.test(prof) && /Badges/.test(prof), 'carte de joueur et badges affichés')
  await p.screenshot({ path: out + `e2e-${mode}-badges.png`, fullPage: mode === 'app' })

  // ---- Révision : les questions P et D apparaissent
  await p.evaluate(() => { const st = JSON.parse(localStorage.getItem('linguaflow:v1')); st.review = { ...st.review, 'P:th-sourd:0': [0, '2000-01-01', 1], 'D:cafe-order:1': [0, '2000-01-01', 1] }; localStorage.setItem('linguaflow:v1', JSON.stringify(st)) })
  await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(800)
  if (mode === 'app') await p.locator('nav[aria-label=Navigation] button', { hasText: 'Révision' }).click()
  else { await p.evaluate(() => window.dispatchEvent(new CustomEvent('lf:mode', { detail: 'review' }))); await p.evaluate(() => document.getElementById('labo').scrollIntoView()) }
  await p.waitForTimeout(700)
  await p.getByRole('button', { name: /Commencer la révision/ }).first().click(); await p.waitForTimeout(400)
  let seenP = false, seenD = false
  for (let k = 0; k < 4; k++) {
    const txt = await p.locator('body').innerText()
    if (/PRONONCIATION ·|Prononciation ·/i.test(txt)) seenP = true
    if (/DIALOGUE A1 ·|Dialogue A1 ·/i.test(txt)) seenD = true
    const opt = p.locator('div.rounded-3xl button[class*="min-h-[52px]"]:not([disabled])').filter({ hasNotText: /Cartes|Quiz|Audio|IA|Révision|Débutant|Élémentaire|Intermédiaire|Avancé|Courant|Maîtrise/ }).first()
    if (!(await opt.count())) break
    await opt.click(); await p.waitForTimeout(150)
    const nx = p.getByRole('button', { name: /Suivant/ })
    if (!(await nx.count())) break
    await nx.click(); await p.waitForTimeout(300)
  }
  check(seenP && seenD, `révision : question de prononciation (${seenP}) et de dialogue (${seenD})`)
  const missing = await p.evaluate(() => [...new Set(JSON.parse(sessionStorage.getItem('__missing') || '[]'))])
  check(missing.length === 0, `chaque texte lu a son enregistrement ${missing.length ? JSON.stringify(missing.slice(0, 5)) : ''}`)
  check(errs.length === 0, `aucune erreur JavaScript ${errs.length ? JSON.stringify(errs.slice(0, 3)) : ''}`)
  await ctx.close()
}
await b.close()
console.log(fails ? `\n${fails} échec(s)` : '\nTous les tests de bout en bout réussissent.')
process.exit(fails ? 1 : 0)
