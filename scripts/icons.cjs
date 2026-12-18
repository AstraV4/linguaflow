// Génère les icônes PNG à partir du logo (nécessite Playwright) : node scripts/icons.cjs
const { chromium } = require('playwright')
const fs = require('fs'), path = require('path')
const pub = path.join(__dirname, '..', 'public')
;(async () => {
  const b = await chromium.launch()
  const round = fs.readFileSync(path.join(pub, 'favicon.svg'), 'utf8')
  const full = fs.readFileSync(path.join(pub, 'icon-full.svg'), 'utf8')
  for (const [name, size, svg, transparent] of [['icon-192.png', 192, round, true], ['icon-512.png', 512, round, true], ['icon-maskable-512.png', 512, full, false], ['apple-touch-icon.png', 180, full, false], ['favicon-32.png', 32, round, true]]) {
    const p = await b.newPage({ viewport: { width: size, height: size } })
    await p.setContent(`<style>*{margin:0}body{background:transparent}img{display:block;width:${size}px;height:${size}px}</style><img src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}">`)
    await p.waitForTimeout(150)
    await p.screenshot({ path: path.join(pub, name), omitBackground: transparent })
    await p.close()
  }
  await b.close()
  console.log('Icônes générées.')
})()
