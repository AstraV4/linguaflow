// Tests de logique : niveaux, badges, comparaison vocale, intégrité des données, scénarios du coach.
// Lancer : node scripts/test-unit.mjs
import assert from 'node:assert/strict'
const R = new URL('../src/', import.meta.url).href
const { playerLevel, xpForLevel, badgeList, BADGES } = await import(R + 'lib/badges.js')
const { matchScore, words } = await import(R + 'lib/listen.js')
const { SCENARIOS, buildPrompt } = await import(R + 'lib/prompt.js')
const { DIALOGUES } = await import(R + 'data/dialogues.js')
const { PRON_LESSONS } = await import(R + 'data/pronunciation.js')
const { cleanIds, mergeIds } = await import(R + 'lib/days.js')
const { cleanReview, keys } = await import(R + 'lib/review.js')
let n = 0; const t = (name, fn) => { fn(); n++; console.log('✓', name) }

t('niveaux de joueur', () => {
  assert.equal(playerLevel(0).n, 1); assert.equal(playerLevel(39).n, 1); assert.equal(playerLevel(40).n, 2)
  assert.equal(playerLevel(400).n, 5); assert.equal(playerLevel(7600).n, 20); assert.equal(playerLevel(7600).title, 'Légende')
  assert.equal(playerLevel(120).title, 'Explorateur'); assert.equal(playerLevel(0).title, 'Renardeau')
  for (let x = 0; x < 20000; x += 37) { const L = playerLevel(x); assert.ok(L.pct >= 0 && L.pct <= 1); assert.ok(x >= xpForLevel(L.n) && x < xpForLevel(L.n + 1)) }
})
t('badges', () => {
  const empty = badgeList({})
  assert.equal(empty.filter((b) => b.earned).length, 0)
  assert.equal(new Set(BADGES.map((b) => b.id)).size, BADGES.length)
  for (const b of BADGES) assert.ok(/^[a-z0-9-]{2,40}$/.test(b.id), b.id)
  const some = badgeList({ xp: 150, detected: 'C1', learned: 9, bestStreak: 4, lessonsDone: ['A1-x'], pronDone: ['th-sourd'], dialoguesDone: ['cafe-order'] })
  const ids = some.filter((b) => b.earned).map((b) => b.id)
  for (const id of ['premiers-pas', 'boussole', 'xp-100', 'sommet', 'cartes-8', 'quiz-serie-3', 'lecon-1', 'pron-1', 'dialogue-1']) assert.ok(ids.includes(id), id)
  assert.ok(!ids.includes('xp-1000'))
  assert.ok(badgeList({ badgesSeen: ['serie-7'] }).find((b) => b.id === 'serie-7').earned, 'un badge vu reste acquis')
})
t('comparaison vocale', () => {
  assert.equal(matchScore('think', ['I think']).score, 1)
  assert.equal(matchScore('think', ['sink']).score, 0)
  assert.equal(matchScore('Don’t go home alone so late.', ["don't go home alone so late"]).score, 1)
  assert.equal(matchScore('I can come to the party at seven.', ['I can come to the party at 7']).score, 1)
  assert.ok(matchScore('Red lorry, yellow lorry.', ['red lorry yellow lolly']).score >= .5)
  assert.deepEqual(words('Its colour'), ['its', 'colour'])
})
t('données des dialogues', () => {
  assert.equal(DIALOGUES.length, 12)
  assert.equal(new Set(DIALOGUES.map((d) => d.id)).size, 12)
  for (const L of ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']) assert.equal(DIALOGUES.filter((d) => d.level === L).length, 2, L)
  for (const d of DIALOGUES) {
    assert.ok(/^[a-z0-9-]{2,40}$/.test(d.id))
    assert.ok(d.lines.length >= 8 && d.lines.every(([w, en, fr]) => (w === 'A' || w === 'B') && en && fr))
    assert.equal(d.questions.length, 3)
    for (const q of d.questions) { assert.ok(q.a >= 0 && q.a < q.o.length); assert.equal(new Set(q.o).size, q.o.length) }
    assert.ok(d.roleplay.partner && d.roleplay.opener && d.roleplay.learner)
    assert.ok(cleanReview({ [keys.dialogue(d.id, 2)]: [0, '2026-01-01', 1] })[keys.dialogue(d.id, 2)], 'clé de révision acceptée')
  }
})
t('données de prononciation', () => {
  assert.equal(PRON_LESSONS.length, 10)
  for (const l of PRON_LESSONS) {
    assert.ok(/^[a-z0-9-]{2,40}$/.test(l.id))
    assert.ok(l.words.length >= 6 && l.words.every(([w, ipa, fr]) => w && /^\/.+\/$/.test(ipa) && fr), l.id)
    assert.ok(l.pairs.length + l.quiz.length >= 3, `${l.id} : au moins 3 questions`)
    for (const q of l.quiz) assert.ok(q.a >= 0 && q.a < q.o.length)
    for (const p of l.pairs) assert.ok(p.length === 2 && p[0] !== p[1])
    assert.ok(cleanReview({ [keys.pron(l.id, 3)]: [0, '2026-01-01', 1] })[keys.pron(l.id, 3)])
  }
})
t('scénarios du coach', () => {
  for (const d of DIALOGUES) { const s = SCENARIOS.find((x) => x.id === `dlg-${d.id}`); assert.ok(s && s.hidden && s.opener === d.roleplay.opener) }
  assert.equal(SCENARIOS.filter((s) => !s.hidden).length, 5)
  const p = buildPrompt({ level: 'B1', scenario: SCENARIOS.find((s) => s.id === 'dlg-doctor'), history: [{ role: 'ai', text: 'Hi' }, { role: 'me', text: 'I have a cold' }] })
  assert.ok(p.includes('GP') && p.includes('LEARNER: I have a cold'))
})
t('listes synchronisées', () => {
  assert.deepEqual(cleanIds(['b', 'a', 'a', 'BAD ID', 3, 'x'.repeat(50)], 'pron'), [])
  assert.deepEqual(cleanIds(['th-sourd', 'h-aspire', 'th-sourd', 'Bad'], 'pron'), ['h-aspire', 'th-sourd'])
  assert.deepEqual(mergeIds(['a1'], ['b2', 'a1'], 'badge'), ['a1', 'b2'])
})
console.log(`\n${n} tests réussis`)
