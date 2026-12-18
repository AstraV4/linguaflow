// Recense tous les textes lus à voix haute sur le site (hors Flo, qui a sa voix ElevenLabs)
// et écrit la liste à générer : scripts/audio/texts.json → [{ key, voice, lang, text }].
//   node scripts/audio/texts.mjs
import { writeFileSync } from 'node:fs'
const R = (p) => new URL(`../../src/${p}`, import.meta.url).href
const { FLASHCARDS, QUIZ, PRONUNCIATION, LEVELS } = await import(R('data/content.js'))
const { LESSONS, FALSE_FRIENDS } = await import(R('data/lessons.js'))
const { COURSE } = await import(R('data/course.js'))
const { PRON_LESSONS } = await import(R('data/pronunciation.js'))
const { DIALOGUES } = await import(R('data/dialogues.js'))
const { IPA_SYMBOLS } = await import(R('lib/ipa.js'))
const { audioKey, voiceFor, cleanText, LANG } = await import(R('lib/audioKey.js'))

const items = [] // [texte, rôle de voix]
const add = (t, role = 'f') => { const c = cleanText(t); if (c && /[a-z]/i.test(c)) items.push([c, role]) }
const strip = (w) => w.replace(/\s*\(.*\)$/, '')

for (const cards of Object.values(FLASHCARDS)) for (const c of cards) { add(c.en); add(c.ex) }
for (const qs of Object.values(QUIZ)) for (const q of qs) add(q.q.replace('___', q.options[q.answer]))
for (const p of PRONUNCIATION) add(p.text)
for (const l of LEVELS) if (l.phrase?.en) add(l.phrase.en)
for (const lessons of Object.values(COURSE)) for (const l of lessons) for (const [en] of l.examples) add(en.replace(/[“”]/g, ''))
for (const f of FALSE_FRIENDS) { add(f.en); add(f.ex) }
for (const l of PRON_LESSONS) {
  for (const [w] of l.words) add(strip(w))
  add(l.sentence)
  for (const p of l.pairs) p.forEach((w) => add(w))
  for (const q of l.quiz) if (q.say) add(q.say)
}
for (const d of DIALOGUES) {
  for (const [who, en] of d.lines) add(en, d.voices?.[who] || 'f')
  for (const [en] of d.phrases) add(en.replace(/…/g, ''))
}
for (const s of IPA_SYMBOLS) if (s.ex) add(s.ex)
add('Break the ice')
add('Could you tell me how to get to the station, please?')

const out = new Map()
for (const accent of ['UK', 'US']) for (const [text, role] of items) {
  const key = audioKey(text, accent, role)
  out.set(key, { key, voice: voiceFor(accent, role), lang: LANG[accent], text })
}
const list = [...out.values()].sort((a, b) => (a.key < b.key ? -1 : 1))
writeFileSync(new URL('./texts.json', import.meta.url), JSON.stringify(list, null, 1))
console.log(`${list.length} enregistrements à produire (${items.length} textes × 2 accents, doublons retirés), ${list.reduce((n, x) => n + x.text.length, 0)} caractères.`)
