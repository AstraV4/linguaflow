// Recense tous les textes lus à voix haute sur le site (hors Flo, qui a sa voix ElevenLabs)
// et écrit la liste à générer : scripts/audio/texts.json → [{ key, voice, lang, text }].
//   node scripts/audio/texts.mjs
import { writeFileSync } from 'node:fs'
const R = (p) => new URL(`../../src/${p}`, import.meta.url).href
const { audioKey, voiceFor, cleanText, LANG } = await import(R('lib/audioKey.js'))

const strip = (w) => w.replace(/\s*\(.*\)$/, '')
const { content } = await import(R('data/index.js'))

// Textes d'une langue : [texte, rôle de voix]
function collect(C, extra) {
  const items = []
  const add = (t, role = 'f') => { const c = cleanText(t); if (c && /[a-zñáéíóúü]/i.test(c)) items.push([c, role]) }
  for (const cards of Object.values(C.FLASHCARDS)) for (const c of cards) { add(c.en); add(c.ex) }
  for (const qs of Object.values(C.QUIZ)) for (const q of qs) add(q.q.replace('___', q.options[q.answer]))
  for (const p of C.PRONUNCIATION) add(p.text)
  for (const l of C.LEVELS) if (l.phrase?.en) add(l.phrase.en)
  for (const lessons of Object.values(C.COURSE)) for (const l of lessons) for (const [en] of l.examples) add(en.replace(/[“”]/g, ''))
  for (const f of C.FALSE_FRIENDS) { add(f.en); add(f.ex) }
  for (const l of C.PRON_LESSONS) {
    for (const [w] of l.words) add(strip(w))
    add(l.sentence)
    for (const p of l.pairs) p.forEach((w) => add(w))
    for (const q of l.quiz) if (q.say) add(q.say)
  }
  for (const d of C.DIALOGUES) {
    for (const [who, en] of d.lines) add(en, d.voices?.[who] || 'f')
    for (const [en] of d.phrases) add(en.replace(/…/g, ''))
  }
  for (const s of C.IPA_SYMBOLS) if (s.ex) add(s.ex)
  extra.forEach((t) => add(t))
  return items
}
const EN = collect(content('en'), ['Break the ice', 'Could you tell me how to get to the station, please?'])
const ES = collect(content('es'), ['Ser pan comido', '¿Me podría decir cómo llegar a la estación, por favor?'])

const out = new Map()
// Parcours (séances) : mots et phrases, voix américaine (celle des séances).
const { allUnits, STORIES } = await import(R('lib/path.js'))
const PATH = []
for (const u of allUnits('en')) { u.words.forEach(([w]) => PATH.push([cleanText(w), 'f'])); u.sentences.forEach(([en]) => PATH.push([cleanText(en), 'f'])) }
const PATH_ES = []
for (const u of allUnits('es')) { u.words.forEach(([w]) => PATH_ES.push([cleanText(w), 'f'])); u.sentences.forEach(([es]) => PATH_ES.push([cleanText(es), 'f'])) }

// Histoires du parcours : chaque phrase.
for (const st of Object.values(STORIES.en).flat()) st.lines.forEach(([t]) => PATH.push([cleanText(t), 'f']))
for (const st of Object.values(STORIES.es).flat()) st.lines.forEach(([t]) => PATH_ES.push([cleanText(t), 'f']))

const jobs = [...PATH.map((x) => ['US', ...x]), ...PATH_ES.map((x) => ['ES', ...x]), ...['UK', 'US'].flatMap((a) => EN.map((x) => [a, ...x])), ...ES.map((x) => ['ES', ...x])]
for (const [accent, text, role] of jobs) {
  const key = audioKey(text, accent, role)
  out.set(key, { key, voice: voiceFor(accent, role), lang: LANG[accent], text })
}
const list = [...out.values()].sort((a, b) => (a.key < b.key ? -1 : 1))
writeFileSync(new URL('./texts.json', import.meta.url), JSON.stringify(list, null, 1))
console.log(`${list.length} enregistrements à produire (anglais : ${EN.length} textes × 2 accents, espagnol : ${ES.length} textes, doublons retirés), ${list.reduce((n, x) => n + x.text.length, 0)} caractères.`)
