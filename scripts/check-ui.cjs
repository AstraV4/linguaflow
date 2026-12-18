// Contrôle automatique de l'affichage : détecte ce qui est coupé, rogné ou qui déborde,
// sur 7 largeurs d'écran, pour le site et pour chaque onglet du mode application.
//
//   npm run build && npm start            (dans un autre terminal, ou PORT=8099 npm start)
//   node scripts/check-ui.cjs [url]       (url par défaut : http://localhost:8099/)
//
// Code de sortie 1 si un problème est trouvé : la CI bloque alors la mise en ligne.
const { chromium } = require('playwright')

const BASE = process.argv[2] || 'http://localhost:8099/'
const LANG = process.argv[3] === 'es' ? 'es' : 'en' // node scripts/check-ui.cjs [url] es : contrôle de la version espagnole
const WIDTHS = [320, 360, 375, 390, 412, 768, 1280]
const TABS = ['Accueil', 'Cours', 'S’entraîner', 'Révision', 'Profil']
const LAB_MODES = ['cards', 'quiz', 'voice', 'chat', 'review']
// État de démonstration : pastilles, série, leçons et révisions présentes, comme chez un vrai utilisateur.
const SEED = {
  profile: { onboarded: true, tourDone: true, checklistHidden: false, goal: 'travel', minutes: 10 },
  level: 'A1', xp: 1234, learned: 12, bestStreak: 7,
  lessonsDone: ['A1-le-verbe-to-be', 'A1-there-is-there-are', 'A1-la-famille', 'B1-le-travail'],
  lang: LANG,
  review: { 'F:A1:kitchen': [0, '2000-01-01', 1], 'Q:A1:i-coffee-every-morning': [0, '2000-01-01', 2], 'L:A1-la-famille:1': [1, '2999-01-01', 3] },
}

// Ouvre une leçon de prononciation (3 étapes) puis un dialogue, et contrôle chaque vue.
async function details(p, where, scope, beforeDialogue) {
  const pron = scope.locator('#prononciation')
  await pron.scrollIntoViewIfNeeded()
  await pron.locator('button.glass').first().click(); await p.waitForTimeout(500)
  for (const step of ['Écouter', 'Reconnaître', 'Parler']) {
    await pron.getByRole('tab', { name: step }).click(); await p.waitForTimeout(350)
    add2(where + ` · prononciation ${step}`, await p.evaluate(audit))
  }
  await pron.getByRole('button', { name: /Toutes les leçons/ }).click(); await p.waitForTimeout(300)
  if (beforeDialogue) await beforeDialogue()
  const dlg = scope.locator('#dialogues')
  await dlg.scrollIntoViewIfNeeded()
  await dlg.locator('button.glass').first().click(); await p.waitForTimeout(500)
  await dlg.getByRole('button', { name: 'Traduction' }).click(); await p.waitForTimeout(200)
  for (let y = 0; y < 4000; y += 600) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(40) }
  add2(where + ' · dialogue ouvert', await p.evaluate(audit))
  await dlg.getByRole('button', { name: /Tous les dialogues/ }).click(); await p.waitForTimeout(300)
}
let add2 = () => {}

// S'exécute dans la page : renvoie la liste des problèmes visibles à l'écran.
function audit() {
  const W = document.documentElement.clientWidth
  const issues = []
  const label = (el) => {
    const t = (el.getAttribute('aria-label') || el.innerText || el.getAttribute('placeholder') || el.tagName).trim().replace(/\s+/g, ' ')
    return `${el.tagName.toLowerCase()} « ${t.slice(0, 50)} »`
  }
  const visible = (el) => {
    if (el.closest('[aria-hidden="true"], .sr-only, [hidden]')) return false
    const cs = getComputedStyle(el)
    if (cs.visibility === 'hidden' || cs.display === 'none') return false
    // Invisible (ex. mot qui sort pendant une animation) : opacité cumulée quasi nulle.
    let o = 1
    for (let a = el; a && a !== document.body; a = a.parentElement) o *= +getComputedStyle(a).opacity
    if (o < 0.05) return false
    const r = el.getBoundingClientRect()
    return r.width > 0 && r.height > 0
  }
  // 1. La page ne doit jamais défiler horizontalement.
  if (document.documentElement.scrollWidth > W + 1) issues.push(`la page déborde en largeur (${document.documentElement.scrollWidth} px pour ${W} px)`)

  // Éléments à vérifier : textes, boutons, champs, images, pastilles.
  const els = [...document.querySelectorAll('body *')].filter((el) => {
    if (!visible(el)) return false
    if (/^(BUTTON|INPUT|TEXTAREA|SELECT|IMG|A)$/.test(el.tagName) || el.getAttribute('role') === 'status') return true
    return [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
  })
  for (const el of els) {
    const r = el.getBoundingClientRect()
    // 2. Rogné par un parent qui masque son contenu.
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const cs = getComputedStyle(a)
      const ox = cs.overflowX, oy = cs.overflowY
      if (ox === 'visible' && oy === 'visible') continue
      const p = a.getBoundingClientRect()
      const scrollX = ox === 'auto' || ox === 'scroll', scrollY = oy === 'auto' || oy === 'scroll'
      const bl = parseFloat(cs.borderLeftWidth), bt = parseFloat(cs.borderTopWidth)
      const out = []
      // Ce qui dépasse en haut ou à gauche n'est jamais atteignable, même en faisant défiler.
      if (r.top < p.top + bt - 1 && a.scrollTop === 0) out.push('haut')
      if (r.left < p.left + bl - 1 && a.scrollLeft === 0) out.push('gauche')
      if (!scrollY && r.bottom > p.bottom + 1) out.push('bas')
      if (!scrollX && r.right > p.right + 1) out.push('droite')
      if (out.length) issues.push(`${label(el)} est coupé (${out.join(', ')}) par ${a.tagName.toLowerCase()}.${String(a.getAttribute('class') || '').split(' ').slice(0, 3).join('.')}`)
      break
    }
    // 3. Texte tronqué dans sa propre boîte.
    const cs = getComputedStyle(el)
    // On mesure le texte lui-même (et non les décors animés, comme le reflet des boutons).
    if (el.tagName !== 'TEXTAREA' && el.tagName !== 'SELECT' && (cs.overflowX !== 'visible' || cs.textOverflow === 'ellipsis') && !(cs.overflowX === 'auto' || cs.overflowX === 'scroll')) {
      const box = el.getBoundingClientRect()
      for (const n of el.childNodes) {
        if (n.nodeType !== 3 || !n.textContent.trim()) continue
        const range = document.createRange(); range.selectNodeContents(n)
        const t = range.getBoundingClientRect()
        if (t.right > box.right + 1 || t.left < box.left - 1) { issues.push(`${label(el)} a un texte tronqué (${Math.round(t.width)} > ${Math.round(box.width)} px)`); break }
      }
      if (cs.textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth + 1) issues.push(`${label(el)} est coupé par des points de suspension`)
    }
    // 4. Texte d'aide (placeholder) trop long pour son champ.
    if ((el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') && el.placeholder && !el.value) {
      const ctx = document.createElement('canvas').getContext('2d')
      ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
      const room = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
      if (ctx.measureText(el.placeholder).width > room + 1) issues.push(`${label(el)} : texte d’aide coupé (${Math.round(ctx.measureText(el.placeholder).width)} > ${Math.round(room)} px)`)
    }
    // 5. Élément qui sort de l'écran sur les côtés (hors zones qui défilent).
    if ((r.right > W + 1 || r.left < -1) && !el.closest('.no-scrollbar, [class*="overflow-x-auto"]')) {
      issues.push(`${label(el)} sort de l’écran (${Math.round(r.left)} → ${Math.round(r.right)} px)`)
    }
  }
  return [...new Set(issues)]
}

// Utilisable comme module (fonction audit) par d'autres tests.
module.exports = { audit }
if (require.main === module) (async () => {
  const b = await chromium.launch()
  const report = {}
  const add = (where, list) => { if (list.length) report[where] = list }
  add2 = add
  for (const w of WIDTHS) {
    const ctx = await b.newContext({ viewport: { width: w, height: w < 768 ? 800 : 900 }, isMobile: w < 768, hasTouch: w < 768, reducedMotion: 'reduce' })
    await ctx.addInitScript((seed) => { if (!localStorage.getItem('linguaflow:v1')) localStorage.setItem('linguaflow:v1', JSON.stringify(seed)) }, SEED)
    const p = await ctx.newPage()
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))

    // Site : on parcourt toute la page, section par section.
    await p.goto(BASE + '?app=0', { waitUntil: 'networkidle' })
    const H = await p.evaluate(() => document.body.scrollHeight)
    for (let y = 0; y < H; y += 500) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(60) }
    await p.waitForTimeout(400)
    for (const mode of LAB_MODES) {
      await p.evaluate((m) => window.dispatchEvent(new CustomEvent('lf:mode', { detail: m })), mode)
      await p.waitForTimeout(450)
      add(`site ${w}px · labo ${mode}`, await p.evaluate(audit))
    }
    await details(p, `site ${w}px`, p.locator('body'))

    // Mode application : chaque onglet, et chaque exercice de l'onglet S'entraîner.
    await p.goto(BASE + '?app=1', { waitUntil: 'networkidle' })
    await p.waitForTimeout(500)
    for (const t of TABS) {
      await p.locator('nav[aria-label=Navigation] button', { hasText: t }).click()
      await p.waitForTimeout(450)
      for (let y = 0; y < 6000; y += 600) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(40) }
      await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(150)
      add(`app ${w}px · ${t}`, await p.evaluate(audit))
      if (t === 'Cours') {
        const view = p.locator('[role=region]:not([hidden])')
        for (const sub of ['Prononciation', 'Dialogues', 'Faux amis', LANG === 'es' ? 'Leçons' : 'Parcours']) {
          await view.getByRole('tab', { name: sub, exact: true }).click(); await p.waitForTimeout(350)
          add(`app ${w}px · Cours › ${sub}`, await p.evaluate(audit))
        }
        await view.getByRole('tab', { name: 'Prononciation', exact: true }).click(); await p.waitForTimeout(300)
        await details(p, `app ${w}px`, view, async () => { await view.getByRole('tab', { name: 'Dialogues', exact: true }).click(); await p.waitForTimeout(300) })
      }
      if (t === 'S’entraîner') {
        for (const mode of LAB_MODES.slice(0, 4)) {
          await p.evaluate((m) => window.dispatchEvent(new CustomEvent('lf:mode', { detail: m })), mode)
          await p.waitForTimeout(450)
          add(`app ${w}px · ${t} ${mode}`, await p.evaluate(audit))
        }
      }
    }
    if (errors.length) report[`${w}px · erreurs JavaScript`] = errors
    await ctx.close()

    // Accueil d'un nouveau visiteur (navigateur vierge) : chaque écran, puis la visite de l'application.
    const fresh = await b.newContext({ viewport: { width: w, height: w < 768 ? 800 : 900 }, isMobile: w < 768, hasTouch: w < 768, reducedMotion: 'reduce' })
    const q = await fresh.newPage()
    await q.goto(BASE + '?app=1', { waitUntil: 'networkidle' })
    const dlg = q.getByRole('dialog')
    await dlg.first().waitFor({ timeout: 5000 })
    add(`accueil ${w}px · bienvenue`, await q.evaluate(audit))
    await dlg.getByRole('button', { name: /C’est parti/ }).click(); await q.waitForTimeout(300)
    add(`accueil ${w}px · langue`, await q.evaluate(audit))
    if (LANG === 'es') await dlg.getByRole('button', { name: /Espagnol/ }).click()
    await dlg.getByRole('button', { name: 'Continuer', exact: true }).click(); await q.waitForTimeout(300)
    add(`accueil ${w}px · objectif`, await q.evaluate(audit))
    await dlg.getByRole('button', { name: /Voyager/ }).click(); await dlg.getByRole('button', { name: 'Continuer', exact: true }).click(); await q.waitForTimeout(300)
    add(`accueil ${w}px · temps par jour`, await q.evaluate(audit))
    await dlg.getByRole('button', { name: 'Continuer', exact: true }).click(); await q.waitForTimeout(300)
    add(`accueil ${w}px · niveau`, await q.evaluate(audit))
    await dlg.getByRole('button', { name: /Je débute/ }).click(); await q.waitForTimeout(300)
    add(`accueil ${w}px · plan`, await q.evaluate(audit))
    await dlg.getByRole('button', { name: /Commencer ma première leçon/ }).click(); await q.waitForTimeout(700)
    add(`accueil ${w}px · visite`, await q.evaluate(audit))
    await fresh.close()
  }
  await b.close()
  const n = Object.values(report).reduce((s, l) => s + l.length, 0)
  for (const [where, list] of Object.entries(report)) { console.log(`\n✗ ${where}`); for (const i of list) console.log(`   – ${i}`) }
  console.log(n ? `\n${n} problème(s) d’affichage (${LANG}).` : `\n✓ Aucun problème d’affichage en ${LANG === 'es' ? 'espagnol' : 'anglais'} (${WIDTHS.length} largeurs, site + ${TABS.length} onglets de l’application).`)
  process.exit(n ? 1 : 0)
})()
