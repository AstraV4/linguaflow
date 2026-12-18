// Tests de la voix de Flo (serveur de voix simulé) : voix réelle, cache, lecture automatique, repli.
// Lancer le site (PORT=8099) puis : node scripts/test-voice.cjs [url]
const { chromium, devices } = require('playwright')
const wav = (() => { const n = 8000, b = Buffer.alloc(44 + n); b.write('RIFF', 0); b.writeUInt32LE(36 + n, 4); b.write('WAVE', 8); b.write('fmt ', 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(8000, 24); b.writeUInt32LE(8000, 28); b.writeUInt16LE(1, 32); b.writeUInt16LE(8, 34); b.write('data', 36); b.writeUInt32LE(n, 40); b.fill(128, 44); return b })()
let fails = 0; const check = (ok, m) => { console.log(ok ? '  ✓' : '  ✗', m); if (!ok) fails++ }
;(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] })
  for (const scenario of ['voix réelle', 'panne du serveur de voix']) {
    console.log(`\n=== ${scenario} ===`)
    const ctx = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 })
    await ctx.addInitScript(() => {
      if (!localStorage.getItem('linguaflow:v1')) localStorage.setItem('linguaflow:v1', JSON.stringify({ profile: { onboarded: true, tourDone: true, checklistHidden: true } }))
      window.__said = []
      const synth = { speaking: false, getVoices: () => [], cancel() {}, onvoiceschanged: null, speak(u) { window.__said.push({ text: u.text, pitch: u.pitch }); setTimeout(() => u.onend && u.onend(), 30) } }
      Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true })
      window.SpeechSynthesisUtterance = function (t) { this.text = t }
    })
    const tts = []
    await ctx.route('**/health', (r) => r.fulfill({ json: { ok: true, voice: true }, headers: { 'Access-Control-Allow-Origin': '*' } }))
    await ctx.route('**/tts', async (r) => {
      tts.push(JSON.parse(r.request().postData()).text)
      if (scenario === 'voix réelle') r.fulfill({ body: wav, headers: { 'Content-Type': 'audio/wav', 'Access-Control-Allow-Origin': '*' } })
      else r.fulfill({ status: 503, json: { error: 'tts_unavailable' }, headers: { 'Access-Control-Allow-Origin': '*' } })
    })
    await ctx.route('**/chat', (r) => r.fulfill({ json: { reply: 'Lovely! Anything else for you today?', reply_fr: 'Super ! Autre chose ?', has_error: false, original: '', corrected: '', explanation_fr: '', tip: '', suggestions: ['No, thanks.', 'A muffin, please.'] }, headers: { 'Access-Control-Allow-Origin': '*' } }))
    const p = await ctx.newPage()
    const errs = []; p.on('pageerror', (e) => errs.push(e.message))
    await p.goto((process.argv[2] || 'http://localhost:8099/') + '?app=0', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500)
    // 1. Flo sur l'accueil
    await p.getByRole('button', { name: /Faire parler Flo/ }).click(); await p.waitForTimeout(800)
    const played = await p.evaluate(() => [...document.querySelectorAll('audio')].length)
    if (scenario === 'voix réelle') {
      check(tts.length === 1 && /Flo/.test(tts[0]), `Flo (accueil) demande sa voix au serveur : « ${tts[0]} »`)
      check((await p.evaluate(() => window.__said.length)) === 0, 'la voix du navigateur n’est pas utilisée')
    } else {
      const said = await p.evaluate(() => window.__said)
      check(said.length === 1 && said[0].pitch === 1, `repli sur la voix du navigateur, hauteur naturelle (pitch ${said[0]?.pitch})`)
    }
    // 2. Coach : réponse lue automatiquement
    await p.evaluate(() => { window.dispatchEvent(new CustomEvent('lf:mode', { detail: 'chat' })); document.getElementById('labo').scrollIntoView() })
    await p.waitForTimeout(1500)
    await p.locator('#coach-input').fill('A cappuccino, please.')
    await p.getByRole('button', { name: 'Envoyer' }).click(); await p.waitForTimeout(1500)
    if (scenario === 'voix réelle') {
      check(tts.includes('Lovely! Anything else for you today?'), 'la réponse du coach est lue avec la voix de Flo')
      // 3. Rejouer la même phrase : pas de nouvel appel (cache)
      const n = tts.length
      await p.waitForTimeout(1500)
      await p.locator('#labo').getByRole('button', { name: /Écouter la réponse avec la voix de Flo/ }).last().click(); await p.waitForTimeout(500)
      check(tts.length === n, 'phrase déjà entendue : rejouée depuis la mémoire, sans nouvel appel')
      // 4. Couper la lecture automatique
      await p.getByRole('button', { name: /Couper la lecture automatique/ }).click()
      await p.locator('#coach-input').fill('No, thanks.')
      await p.getByRole('button', { name: 'Envoyer' }).click(); await p.waitForTimeout(1200)
      check(tts.length === n, 'lecture automatique coupée : rien n’est lu')
      check(await p.evaluate(() => localStorage.getItem('lf:flo-voice')) === 'off', 'le réglage est mémorisé')
    } else {
      const said = await p.evaluate(() => window.__said.map((x) => x.text))
      check(said.includes('Lovely! Anything else for you today?'), 'réponse du coach lue par la voix de secours')
    }
    check(errs.length === 0, `aucune erreur JavaScript ${errs.join(' | ')}`)
    await ctx.close()
  }
  await b.close()
  console.log(fails ? `\n${fails} échec(s)` : '\nTous les tests de la voix réussissent.'); process.exit(fails ? 1 : 0)
})()
