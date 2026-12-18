// Couverture audio : déclenche tous les boutons « Écouter » du site (leçons, prononciation, dialogues,
// faux amis, labo…) et vérifie que chaque son vient d'un enregistrement naturel, jamais de la voix du navigateur.
// Lancer le site (PORT=8099) puis : node scripts/test-audio.cjs [url]
const { chromium, devices } = require('playwright')
const BASE = process.argv[2] || 'http://localhost:8099/'
const LANG = process.argv[3] === 'es' ? 'es' : 'en' // node scripts/test-audio.cjs [url] es
;(async () => {
  const b = await chromium.launch()
  const ctx = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1, reducedMotion: 'reduce' })
  await ctx.addInitScript((lang) => {
    if (!localStorage.getItem('linguaflow:v1')) localStorage.setItem('linguaflow:v1', JSON.stringify({ lang, profile: { onboarded: true, tourDone: true, checklistHidden: true } }))
    window.__spoken = []
    window.addEventListener('lf:spoken', (e) => window.__spoken.push(e.detail))
    HTMLMediaElement.prototype.play = function () { setTimeout(() => this.dispatchEvent(new Event('ended')), 1); return Promise.resolve() }
    const synth = { getVoices: () => [], cancel() {}, speak(u) { setTimeout(() => u.onend && u.onend(), 1) }, onvoiceschanged: null }
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true })
    window.SpeechSynthesisUtterance = function (t) { this.text = t }
  }, LANG)
  const p = await ctx.newPage()
  const errs = []; p.on('pageerror', (e) => errs.push(e.message))
  await p.goto(BASE + '?app=0', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500)
  const tick = () => p.waitForTimeout(60)
  // Dans la page : touche tous les boutons d'écoute visibles d'une zone.
  const listenAll = (sel) => p.evaluate((sel) => {
    let n = 0
    for (const b of document.querySelectorAll(`${sel} button`)) {
      const label = (b.getAttribute('aria-label') || '') + ' ' + b.textContent
      if (/Écouter|Toucher pour révéler/.test(label) || b.closest('li')?.closest('#prononciation, #dialogues')) { b.click(); n++ }
    }
    return n
  }, sel)
  const clickText = (sel, re) => p.evaluate(([sel, re]) => { const r = new RegExp(re); const b = [...document.querySelectorAll(`${sel} button`)].find((x) => r.test(x.textContent)); b?.click(); return !!b }, [sel, re])
  let total = 0

  // Leçons : chaque niveau, chaque leçon ouverte
  for (const lvl of ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']) {
    await p.evaluate((lvl) => [...document.querySelectorAll('#cours [role=tab]')].find((t) => t.textContent.trim().startsWith(lvl))?.click(), lvl); await tick()
    const n = await p.evaluate(() => document.querySelectorAll('#cours article button[aria-expanded]').length)
    for (let i = 0; i < n; i++) {
      await p.evaluate((i) => document.querySelectorAll('#cours article button[aria-expanded]')[i].click(), i); await tick()
      total += await listenAll('#cours article')
    }
  }
  // Faux amis
  await clickText('#faux-amis', 'Voir les'); await tick()
  await p.evaluate(() => document.querySelectorAll('#faux-amis button[aria-expanded=false]').forEach((b) => b.click())); await tick()
  total += await listenAll('#faux-amis')
  // Prononciation : chaque leçon (mots, phrase, questions à l'écoute)
  const nP = await p.evaluate(() => document.querySelectorAll('#prononciation button.glass').length)
  for (let i = 0; i < nP; i++) {
    await p.evaluate((i) => document.querySelectorAll('#prononciation button.glass')[i].click(), i); await tick()
    total += await listenAll('#prononciation')
    await clickText('#prononciation [role=tablist]', 'Reconnaître'); await tick()
    total += await listenAll('#prononciation')
    await clickText('#prononciation', 'Toutes les leçons'); await tick()
  }
  // Dialogues : chaque réplique et chaque expression clé
  const nD = await p.evaluate(() => document.querySelectorAll('#dialogues button.glass').length)
  for (let i = 0; i < nD; i++) {
    await p.evaluate((i) => document.querySelectorAll('#dialogues button.glass')[i].click(), i); await tick()
    total += await listenAll('#dialogues')
    await clickText('#dialogues', 'Tous les dialogues'); await tick()
  }
  // Labo : mode Audio (chaque phrase), flashcards (recto, verso), quiz express
  await p.evaluate(() => window.dispatchEvent(new CustomEvent('lf:mode', { detail: 'voice' }))); await p.waitForTimeout(500)
  const nV = await p.evaluate(() => document.querySelectorAll('#labo button:has(span.chip)').length)
  for (let i = 0; i < nV; i++) {
    await p.evaluate((i) => document.querySelectorAll('#labo button:has(span.chip)')[i]?.click(), i); await p.waitForTimeout(400)
    if (await clickText('#labo', '^Écouter$')) total++
  }
  await p.evaluate(() => window.dispatchEvent(new CustomEvent('lf:mode', { detail: 'cards' }))); await p.waitForTimeout(500)
  for (let i = 0; i < 8; i++) { total += await listenAll('#labo'); await clickText('#labo', 'Je connais'); await p.waitForTimeout(250) }
  await p.evaluate(() => window.dispatchEvent(new CustomEvent('lf:mode', { detail: 'quiz' }))); await p.waitForTimeout(500)
  for (let i = 0; i < 5; i++) {
    await p.evaluate(() => document.querySelector('#labo button:has(span.rounded-lg)')?.click()); await p.waitForTimeout(200)
    total += await listenAll('#labo'); await clickText('#labo', 'Question suivante'); await p.waitForTimeout(350)
  }
  // Accueil, niveaux, méthode
  total += await listenAll('#accueil'); total += await listenAll('#parcours'); total += await listenAll('#methode')

  const spoken = await p.evaluate(() => window.__spoken)
  await b.close()
  const rec = spoken.filter((s) => s.via === 'recording')
  const missing = [...new Set(spoken.filter((s) => s.via === 'browser').map((s) => `${s.accent}/${s.voice} « ${s.text} »`))]
  console.log(`${total} boutons touchés · ${spoken.length} lectures · ${rec.length} depuis un enregistrement · ${new Set(rec.map((s) => s.text)).size} textes différents`)
  if (missing.length) { console.log(`✗ ${missing.length} texte(s) sans enregistrement :`); missing.slice(0, 25).forEach((m) => console.log('   –', m)) }
  if (errs.length) console.log('✗ erreurs JavaScript :', errs.slice(0, 5))
  const wrongLang = spoken.filter((s) => (LANG === 'es') !== (s.accent === 'ES'))
  if (wrongLang.length) console.log(`✗ ${wrongLang.length} lecture(s) dans la mauvaise langue, ex. « ${wrongLang[0].text} » (${wrongLang[0].accent})`)
  const ok = !missing.length && !errs.length && !wrongLang.length && rec.length > (LANG === 'es' ? 150 : 300)
  console.log(`[${LANG}]`, ok ? '✓ Couverture audio complète : chaque son vient d’un enregistrement naturel.' : '✗ Couverture audio incomplète.')
  process.exit(ok ? 0 : 1)
})()
