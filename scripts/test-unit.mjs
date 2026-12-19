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
const { content, ALL_LANGS } = await import(R + 'data/index.js')
const { cleanLessons } = await import(R + 'lib/days.js')
const { LANGS, cleanLang, cleanLangLevels, mergeLangLevels } = await import(R + 'lib/lang.js')
const { audioKey, voiceFor } = await import(R + 'lib/audioKey.js')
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
  assert.equal(DIALOGUES.length, 18)
  assert.equal(new Set(DIALOGUES.map((d) => d.id)).size, 18)
  for (const L of ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']) assert.equal(DIALOGUES.filter((d) => d.level === L).length, 3, L)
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
  assert.equal(SCENARIOS.filter((s) => !s.hidden && s.lang === 'en').length, 5)
  const p = buildPrompt({ level: 'B1', scenario: SCENARIOS.find((s) => s.id === 'dlg-doctor'), history: [{ role: 'ai', text: 'Hi' }, { role: 'me', text: 'I have a cold' }] })
  assert.ok(p.includes('GP') && p.includes('LEARNER: I have a cold'))
})
t('listes synchronisées', () => {
  assert.deepEqual(cleanIds(['b', 'a', 'a', 'BAD ID', 3, 'x'.repeat(50)], 'pron'), [])
  assert.deepEqual(cleanIds(['th-sourd', 'h-aspire', 'th-sourd', 'Bad'], 'pron'), ['h-aspire', 'th-sourd'])
  assert.deepEqual(mergeIds(['a1'], ['b2', 'a1'], 'badge'), ['a1', 'b2'])
})
t('espagnol : intégrité du contenu', () => {
  const C = content('es')
  assert.deepEqual(C.LEVEL_IDS, ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'])
  assert.equal(C.COURSE_COUNT, 48)
  for (const L of C.LEVEL_IDS) assert.equal(C.COURSE[L].map((l) => l.type[0]).join(''), 'ggggvvee', L)
  assert.equal(new Set(C.PRONUNCIATION.map((p) => p.text)).size, C.PRONUNCIATION.length)
  const lessonIds = Object.values(C.COURSE).flat().map((l) => l.id)
  assert.equal(new Set(lessonIds).size, lessonIds.length)
  assert.deepEqual(cleanLessons(lessonIds).length, lessonIds.length, 'identifiants de leçons acceptés par la synchronisation')
  const enIds = new Set(Object.values(content('en').COURSE).flat().map((l) => l.id))
  assert.ok(lessonIds.every((id) => !enIds.has(id) && /^[ABC][12]-es-/.test(id)))
  for (const L of C.LEVEL_IDS) {
    assert.ok(C.FLASHCARDS[L].length >= 10 && C.QUIZ[L].length >= 10 && C.PLACEMENT[L].length >= 4, L)
    assert.ok(C.LEVELS.find((x) => x.id === L)?.phrase?.en, `phrase ${L}`)
    for (const q of C.QUIZ[L]) { assert.ok(q.answer >= 0 && q.answer < q.options.length && q.q.includes('___'), q.q); assert.equal(new Set(q.options).size, q.options.length, q.q) }
    for (const c of C.FLASHCARDS[L]) {
      assert.ok(c.en && c.fr && c.ex && /^\/.+\/$/.test(c.ipa), c.en)
      assert.ok(cleanReview({ [keys.card(L, c.en, 'es')]: [0, '2026-01-01', 1] })[keys.card(L, c.en, 'es')], `clé ${c.en}`)
      assert.notEqual(keys.card(L, c.en, 'es'), keys.card(L, c.en, 'en'))
      assert.ok(!c.ipa.includes('ʎ'), `yéisme : ${c.en}`)
    }
    for (const q of C.QUIZ[L]) assert.ok(cleanReview({ [keys.quiz(L, q.q, 'es')]: [0, '2026-01-01', 1] })[keys.quiz(L, q.q, 'es')])
  }
  for (const l of Object.values(C.COURSE).flat()) for (const q of l.quiz) assert.ok(q.a >= 0 && q.a < q.o.length && new Set(q.o).size === q.o.length, l.id)
  assert.equal(C.DIALOGUES.length, 18)
  for (const L of C.LEVEL_IDS) assert.equal(C.DIALOGUES.filter((d) => d.level === L).length, 3, L)
  const allDlg = ALL_LANGS.flatMap((lg) => content(lg).DIALOGUES.map((d) => d.id))
  assert.equal(new Set(allDlg).size, allDlg.length, 'identifiants de dialogues uniques entre langues')
  for (const d of C.DIALOGUES) {
    assert.ok(/^[a-z0-9-]{2,40}$/.test(d.id) && d.lines.length >= 8 && d.questions.length === 3)
    for (const q of d.questions) assert.ok(q.a >= 0 && q.a < q.o.length)
    for (const [w] of d.lines) assert.ok(['f', 'f2', 'm', 'm2'].includes(d.voices?.[w] || 'f'), d.id)
  }
  const allPron = ALL_LANGS.flatMap((lg) => content(lg).PRON_LESSONS.map((x) => x.id))
  assert.equal(new Set(allPron).size, allPron.length)
  for (const l of C.PRON_LESSONS) {
    assert.ok(l.words.length >= 6 && l.words.every(([w, ipa, fr]) => w && /^\/.+\/$/.test(ipa) && fr), l.id)
    for (const q of l.quiz) assert.ok(q.a >= 0 && q.a < q.o.length)
    for (const p of l.pairs) assert.ok(p.length === 2 && p[0] !== p[1])
  }
})
t('espagnol : langue, voix et comparaison vocale', () => {
  assert.equal(cleanLang('es'), 'es'); assert.equal(cleanLang('de'), 'en'); assert.equal(cleanLang(undefined), 'en')
  assert.deepEqual(cleanLangLevels({ es: { level: 'C2', detected: 'B1' } }), { es: { level: 'C2', detected: 'B1' } })
  assert.deepEqual(cleanLangLevels({ es: { level: 'D1', detected: 'Z' } }), { es: { level: 'A1', detected: null } })
  assert.deepEqual(mergeLangLevels({ es: { level: 'A2', detected: 'A2' } }, { es: { level: 'B1', detected: null } }), { es: { level: 'B1', detected: 'A2' } })
  assert.deepEqual(LANGS.es.accents, ['ES'])
  assert.equal(voiceFor('ES', 'm'), 'em_alex'); assert.equal(voiceFor('ES'), 'ef_dora')
  assert.notEqual(audioKey('No', 'ES'), audioKey('No', 'US'))
  assert.equal(matchScore('¿Cómo estás?', ['como estas'], 'es').score, 1)
  assert.equal(matchScore('Tengo veinte años.', ['tengo 20 años'], 'es').score, 1)
  assert.equal(matchScore('perro', ['pero'], 'es').score, 0)
  assert.equal(matchScore('El niño está en España.', ['el nino esta en espana'], 'es').score, 1)
})
t('espagnol : coach', () => {
  const es = SCENARIOS.filter((s) => s.lang === 'es')
  assert.equal(es.filter((s) => !s.hidden).length, 4)
  for (const d of content('es').DIALOGUES) assert.ok(es.some((s) => s.id === `dlg-${d.id}` && s.hidden && s.opener === d.roleplay.opener), d.id)
  assert.equal(new Set(SCENARIOS.map((s) => s.id)).size, SCENARIOS.length)
  const p = buildPrompt({ level: 'A2', scenario: es[0], history: [{ role: 'ai', text: '¡Hola!' }, { role: 'me', text: 'Quiero un café' }] })
  assert.ok(p.includes('Spanish of Spain') && p.includes('vosotros') && p.includes('LEARNER: Quiero un café') && !p.includes('English conversation partner'))
  const en = buildPrompt({ level: 'B1', scenario: SCENARIOS.find((s) => s.id === 'cafe'), history: [{ role: 'me', text: 'Hi' }] })
  assert.ok(en.includes('English conversation partner'))
})
t('badges multilingues', () => {
  const C = content('es')
  const A1 = C.COURSE.A1.map((l) => l.id)
  const b = badgeList({ lessonsDone: A1 })
  assert.ok(b.find((x) => x.id === 'niveau-complet').earned, 'un niveau d’espagnol bouclé compte')
  assert.ok(!b.find((x) => x.id === 'lecons-toutes').earned)
  assert.equal(b.find((x) => x.id === 'lecons-toutes').v, Math.floor(100 * A1.length / C.COURSE_COUNT))
  assert.ok(badgeList({ dialoguesDone: C.DIALOGUES.map((d) => d.id) }).find((x) => x.id === 'dialogue-tous').earned)
  assert.ok(badgeList({ pronDone: C.PRON_LESSONS.map((d) => d.id) }).find((x) => x.id === 'pron-toutes').earned)
  const es = badgeList({ langLevels: { es: { level: 'C1', detected: 'C1' } } })
  assert.ok(es.find((x) => x.id === 'boussole').earned && es.find((x) => x.id === 'sommet').earned, 'le test de niveau en espagnol compte')
})
const P = await import(R + 'lib/path.js')
t('parcours : séances, examen, déblocage', () => {
  for (const [lang, lvl] of ['en', 'es'].flatMap((lg) => P.PATH_LEVELS.map((l) => [lg, l]))) {
    const units = P.unitsOf(lang, lvl)
    assert.equal(units.length, 8, lvl)
    assert.equal(new Set(units.map((u) => u.id)).size, 8)
    for (const u of units) {
      assert.ok(u.words.length >= 8 && u.sentences.length >= 12, u.id)
      for (let k = 0; k < P.SESSIONS_PER_UNIT; k++) {
        const ex = P.buildSession(u, k)
        assert.ok(ex.length >= 10, `${u.id} séance ${k}`)
        for (const e of ex) {
          if (e.type === 'build' || e.type === 'listen') { const bank = [...e.bank]; for (const t of P.tokens(e.answer)) { const i = bank.indexOf(t); assert.ok(i >= 0, `${e.key} : mot « ${t} » absent`); bank.splice(i, 1) } }
          if (e.type === 'choice' || e.type === 'blank') { assert.ok(e.options.includes(e.answer), e.key); assert.equal(new Set(e.options).size, e.options.length, e.key) }
        }
      }
    }
    assert.equal(P.buildExam(lang, lvl).length, P.EXAM_SIZE)
  }
  assert.ok(P.sameAnswer("I'm fine, thank you", 'I am fine, thank you.') && P.sameAnswer('dont forget', "Don't forget") === false)
  assert.ok(P.sameAnswer("Don't forget your passport", 'Do not forget your passport.'))
  const empty = P.cleanPath(null)
  assert.equal(P.unlockedLevel('en', empty, null), 'A1')
  assert.equal(P.unlockedLevel('en', empty, 'B1'), 'B1', 'le test de niveau ouvre son niveau')
  assert.equal(P.unlockedLevel('en', { done: {}, exams: ['en-A1'] }, null), 'A2', 'examen A1 réussi → A2 ouvert')
  let st = P.levelState('en', 'A1', empty, null)
  assert.ok(st.units[0].unlocked && !st.units[1].unlocked && !st.allDone)
  st = P.levelState('en', 'A1', P.cleanPath({ done: { 'a1-hello': 5 } }), null)
  assert.ok(st.units[1].unlocked && !st.units[2].unlocked, 'unité suivante ouverte après 5 séances')
  assert.ok(!P.levelState('en', 'A2', empty, null).open, 'A2 fermé tant que l’examen A1 n’est pas réussi')
  const all = Object.fromEntries(P.unitsOf('en', 'A1').map((u) => [u.id, 5]))
  assert.deepEqual(P.nextSession('en', { done: all, exams: [] }, null), { level: 'A1', exam: true })
  assert.deepEqual(P.mergePath({ done: { 'a1-hello': 2 }, exams: [] }, { done: { 'a1-hello': 4, 'a1-food': 1 }, exams: ['en-A1'] }), { done: { 'a1-food': 1, 'a1-hello': 4 }, exams: ['en-A1'], mocks: {} })
  assert.deepEqual(P.cleanPath({ done: { 'a1-hello': 99, 'BAD ID': 2 }, exams: ['en-A1', 'x'] }), { done: { 'a1-hello': 5 }, exams: ['en-A1'], mocks: {} })
  const allIds = ['en', 'es'].flatMap((lg) => P.allUnits(lg).map((u) => u.id))
  assert.equal(new Set(allIds).size, allIds.length, 'identifiants d’unités uniques entre langues')
  assert.equal(P.unlockedLevel('es', { done: {}, exams: ['en-A1'] }, null), 'A1', 'un examen d’anglais n’ouvre pas l’espagnol')
  assert.ok(P.sameAnswer('Como estas', '¿Cómo estás?', 'es') && !P.sameAnswer('Como estas', '¿Cómo estás?', 'en'))
  assert.deepEqual(P.tokens('¿De dónde eres?'), ['De', 'dónde', 'eres'])
})
const AV = await import(R + 'lib/avatar.js')
const PR = await import(R + 'lib/profile.js')
t('avatar : catalogue, boutique, étoiles', () => {
  assert.deepEqual(AV.cleanAvatar({ fur: 'night', acc: 'zzz', outfit: 'tuxedo', bg: 'space', frame: 'gold' }), { fur: 'night', acc: 'none', outfit: 'tuxedo', bg: 'space', frame: 'gold' })
  assert.deepEqual(AV.cleanOwned(['acc:tophat', 'acc:tophat', 'x:y']), ['acc:tophat'])
  const prof = PR.cleanProfile({ starsEarned: 80, owned: ['acc:tophat', 'bg:space'] })
  assert.equal(AV.starsLeft(prof), 80 - 50 - 40 < 0 ? 0 : 80 - 50 - 40)
  assert.equal(AV.starsLeft(PR.cleanProfile({ starsEarned: 100, owned: ['acc:tophat'] })), 50)
  const ctx = { badges: new Set(['serie-7']), exams: ['en-A1'], bestStreakDays: 7 }
  const st = (slot, id, p = prof) => AV.itemState(slot, AV.findItem(slot, id), p, ctx)
  assert.equal(st('acc', 'glasses'), 'owned'); assert.equal(st('acc', 'tophat'), 'owned'); assert.equal(st('acc', 'cowboy'), 'buy')
  assert.equal(st('frame', 'fire'), 'owned'); assert.equal(st('acc', 'crown'), 'locked'); assert.equal(st('bg', 'uk'), 'owned'); assert.equal(st('bg', 'es'), 'locked')
  assert.equal(st('acc', 'party'), 'owned'); assert.equal(st('frame', 'gold'), 'locked'); assert.equal(st('outfit', 'graduate'), 'owned')
  assert.equal(AV.starsFor('lesson', { mistakes: 0 }), 3); assert.equal(AV.starsFor('lesson', { mistakes: 2 }), 1); assert.equal(AV.starsFor('exam', { passed: true }), 10); assert.equal(AV.starsFor('exam', { passed: false }), 0)
  const m = PR.mergeProfile({ starsEarned: 30, owned: ['acc:beret'] }, { starsEarned: 12, owned: ['bg:beach'] })
  assert.equal(m.starsEarned, 30, 'étoiles jamais perdues'); assert.deepEqual(m.owned, ['acc:beret', 'bg:beach'])
  for (const [slot] of AV.SLOTS) for (const it of AV.ITEMS[slot]) assert.ok(!it.badge && !it.exam && !it.streak || it.how, `${slot}:${it.id} explique comment le débloquer`)
})
const Q = await import(R + 'lib/quests.js')
t('quêtes du jour', () => {
  for (const d of ['2026-01-01', '2026-06-15', '2026-12-19', '2027-03-02']) {
    const qs = Q.questsFor(d)
    assert.equal(qs.length, 3, d); assert.equal(qs[0].id, 'xp')
    assert.equal(new Set(qs.map((q) => q.metric)).size, 3, 'un seul objectif par type')
    assert.deepEqual(Q.questsFor(d).map((q) => q.id), qs.map((q) => q.id), 'même tirage pour la même date')
  }
  let q = Q.bump(null, 'sessions', 1, '2026-12-19'); q = Q.bump(q, 'sessions', 1, '2026-12-19')
  q = Q.bump(q, 'combo', 7, '2026-12-19'); q = Q.bump(q, 'combo', 4, '2026-12-19')
  assert.deepEqual(q.counts, { combo: 7, sessions: 2 }, 'les séances s’additionnent, la série garde son meilleur score')
  assert.deepEqual(Q.bump(q, 'sessions', 1, '2026-12-20').counts, { sessions: 1 }, 'nouveau jour : compteurs remis à zéro')
  const merged = Q.mergeQuests({ day: '2026-12-19', counts: { sessions: 3 }, claimed: ['xp'] }, { day: '2026-12-19', counts: { sessions: 1, review: 2 }, claimed: ['perfect'] })
  assert.deepEqual(merged, { day: '2026-12-19', counts: { review: 2, sessions: 3 }, claimed: ['perfect', 'xp'] })
  assert.equal(Q.mergeQuests({ day: '2026-12-18', counts: { sessions: 9 } }, { day: '2026-12-19', counts: {} }).day, '2026-12-19')
  const st = Q.questState({ day: '2026-12-19', counts: { sessions: 5, perfect: 1, combo: 20, listen: 9, speak: 9, review: 9 }, claimed: [] }, { todayXp: 60, dailyGoal: 50 }, '2026-12-19')
  assert.ok(st.list.every((x) => x.done && !x.claimed) && !st.chest.ready)
  let c = { day: '2026-12-19', counts: {}, claimed: [] }
  for (const x of st.list) c = Q.claim(c, x.id, '2026-12-19')
  assert.ok(Q.questState(c, { todayXp: 60, dailyGoal: 50 }, '2026-12-19').chest.ready, 'coffre prêt quand les 3 quêtes sont récupérées')
  assert.deepEqual(Q.cleanQuests({ day: 'x' }).claimed, [])
})
t('histoires et examens blancs', () => {
  const ids = []
  for (const lang of ['en', 'es']) for (const lvl of P.PATH_LEVELS) {
    const st = P.storiesOf(lang, lvl)
    assert.equal(st.length, 2, `${lang} ${lvl}`)
    for (const x of st) {
      ids.push(x.id)
      assert.ok(/^[a-z0-9-]{3,40}$/.test(x.id), x.id)
      assert.ok(x.lines.length >= 8 && x.lines.every(([t, f]) => t && f), x.id)
      assert.equal(x.questions.length, 3, x.id)
      for (const q of x.questions) { assert.ok(q.a >= 0 && q.a < q.o.length, x.id); assert.equal(new Set(q.o).size, q.o.length, x.id) }
    }
    const m = P.buildMock(lang, lvl, 42)
    assert.equal(m.length, 20, `examen blanc ${lang} ${lvl}`)
    assert.deepEqual([...new Set(m.map((e) => e.section))], ['listening', 'reading', 'grammar'])
    for (const e of m) if (e.options) assert.ok(e.options.includes(e.answer), e.key)
  }
  assert.equal(new Set(ids).size, ids.length, 'identifiants d’histoires uniques')
  const merged = P.mergePath({ done: {}, exams: [], mocks: { 'en-A1': 60 } }, { done: { 'st-en-a1-cat': 1 }, exams: [], mocks: { 'en-A1': 45, 'es-B2': 90 } })
  assert.deepEqual(merged.mocks, { 'en-A1': 60, 'es-B2': 90 }, 'meilleur score d’examen blanc conservé')
  assert.equal(merged.done['st-en-a1-cat'], 1)
  assert.equal(P.mockVerdict(85), 'Niveau acquis'); assert.equal(P.mockVerdict(65), 'Presque acquis'); assert.equal(P.mockVerdict(30), 'À consolider')
})
console.log(`\n${n} tests réussis`)
