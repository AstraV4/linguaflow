// Moteur du parcours : unités → séances d'exercices générées à partir des mots et phrases de l'unité,
// vérification des réponses, déblocage des unités et des niveaux, cœurs.
import { EN_A1 } from '../data/path/en-a1.js'
import { EN_A2 } from '../data/path/en-a2.js'
import { EN_B1 } from '../data/path/en-b1.js'
import { EN_B2 } from '../data/path/en-b2.js'
import { EN_C1 } from '../data/path/en-c1.js'
import { EN_C2 } from '../data/path/en-c2.js'
import { ES_A1 } from '../data/path/es-a1.js'
import { ES_A2 } from '../data/path/es-a2.js'
import { ES_B1 } from '../data/path/es-b1.js'
import { ES_B2 } from '../data/path/es-b2.js'
import { ES_C1 } from '../data/path/es-c1.js'
import { ES_C2 } from '../data/path/es-c2.js'
import { STORIES_EN } from '../data/path/stories-en.js'
import { STORIES_ES } from '../data/path/stories-es.js'
import { content } from '../data/index.js'

export const PATH_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
export const UNITS = {
  en: { A1: EN_A1, A2: EN_A2, B1: EN_B1, B2: EN_B2, C1: EN_C1, C2: EN_C2 },
  es: { A1: ES_A1, A2: ES_A2, B1: ES_B1, B2: ES_B2, C1: ES_C1, C2: ES_C2 },
}
export const SESSIONS_PER_UNIT = 5
export const EXAM_SIZE = 20
export const EXAM_PASS = 16 // 80 %
export const MAX_HEARTS = 5
export const HEART_MINUTES = 30 // un cœur revient toutes les 30 minutes
export const hasPath = (lang) => !!UNITS[lang]
export const STORIES = { en: STORIES_EN, es: STORIES_ES }
export const storiesOf = (lang, level) => STORIES[lang]?.[level] || []
// Les histoires s'ouvrent au milieu du niveau (après l'unité 4) et à la fin (après l'unité 8).
export const STORY_AFTER = [4, 8]
export const MOCK_MINUTES = 15
export const unitsOf = (lang, level) => UNITS[lang]?.[level] || []
export const allUnits = (lang) => PATH_LEVELS.flatMap((l) => unitsOf(lang, l).map((u) => ({ ...u, level: l })))

/* ---------- Comparaison des réponses ---------- */
export const norm = (s) => String(s).toLowerCase().normalize('NFC')
  .replace(/[’‘`]/g, "'").replace(/[“”«»]/g, '"')
  .replace(/[.,!?;:"¿¡…]/g, ' ').replace(/\s+/g, ' ').trim()
// Contractions acceptées dans les deux formes (I'm / I am…).
const CONTRACTIONS = [[/\bi'm\b/g, 'i am'], [/\byou're\b/g, 'you are'], [/\bwe're\b/g, 'we are'], [/\bthey're\b/g, 'they are'], [/\bhe's\b/g, 'he is'], [/\bshe's\b/g, 'she is'], [/\bit's\b/g, 'it is'], [/\bthat's\b/g, 'that is'], [/\bwhat's\b/g, 'what is'], [/\bdon't\b/g, 'do not'], [/\bdoesn't\b/g, 'does not'], [/\bdidn't\b/g, 'did not'], [/\bcan't\b/g, 'cannot'], [/\bcan not\b/g, 'cannot'], [/\bwon't\b/g, 'will not'], [/\bisn't\b/g, 'is not'], [/\baren't\b/g, 'are not'], [/\bwasn't\b/g, 'was not'], [/\bi've\b/g, 'i have'], [/\bi'll\b/g, 'i will'], [/\blet's\b/g, 'let us'], [/\bi'd\b/g, 'i would']]
export const canon = (s) => CONTRACTIONS.reduce((t, [re, v]) => t.replace(re, v), norm(s))
const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
/** Réponse juste ? En espagnol, un accent oublié est toléré (la correction l'affiche). */
export const sameAnswer = (a, b, lang = 'en') => canon(a) === canon(b) || (lang === 'es' && plain(norm(a)) === plain(norm(b)))
/** Découpe une phrase en mots pour la banque de mots (la ponctuation finale disparaît). */
export const tokens = (s) => String(s).replace(/^[¿¡]+/, '').replace(/[.!?…]+$/, '').replace(/[,¿¡]/g, '').replace(/[!?]/g, '').split(/\s+/).filter(Boolean)

/* ---------- Hasard reproductible (même séance = mêmes exercices) ---------- */
function rng(seed) {
  let h = 2166136261
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296 }
}
const shuffle = (arr, r) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
const pickOthers = (pool, exclude, n, r) => shuffle(pool.filter((x) => x !== exclude), r).slice(0, n)

/* ---------- Fabrication des exercices ---------- */
// Types : match (paires), choice (QCM), build (reconstruire), listen (écouter et reconstruire / écrire), speak (parler), blank (mot manquant).
function wordChoice(unit, i, r) {
  const [en, fr] = unit.words[i % unit.words.length]
  const others = pickOthers(unit.words.map((w) => w[1]), fr, 3, r)
  return { type: 'choice', prompt: `Que veut dire « ${en} » ?`, say: en, options: shuffle([fr, ...others], r), answer: fr }
}
function sentenceChoice(unit, s, r, pool) {
  const [en, fr] = s
  const others = pickOthers(pool.map((x) => x[0]), en, 2, r)
  return { type: 'choice', prompt: `Comment dit-on : « ${fr} » ?`, options: shuffle([en, ...others], r), answer: en, sayAnswer: true }
}
function build(s, toEnglish, r, pool) {
  const [en, fr] = s
  const target = toEnglish ? en : fr
  const words = tokens(target)
  // Mots pièges tirés d'autres phrases de l'unité, absents de la réponse.
  const extra = shuffle([...new Set(pool.flatMap((x) => tokens(toEnglish ? x[0] : x[1])))].filter((w) => !words.some((t) => norm(t) === norm(w))), r).slice(0, Math.min(4, Math.max(2, Math.round(words.length / 2))))
  return { type: 'build', prompt: toEnglish ? fr : en, say: toEnglish ? null : en, answer: target, bank: shuffle([...words, ...extra], r), lang: toEnglish ? 'en' : 'fr' }
}
function listen(s, r, pool, typed) {
  const [en, fr] = s
  const words = tokens(en)
  const extra = shuffle([...new Set(pool.flatMap((x) => tokens(x[0])))].filter((w) => !words.some((t) => norm(t) === norm(w))), r).slice(0, 3)
  return { type: 'listen', say: en, answer: en, translation: fr, bank: shuffle([...words, ...extra], r), typed }
}
function blank(s, r, unit) {
  const [en, fr] = s
  const words = tokens(en)
  // On retire un mot du vocabulaire de l'unité s'il est dans la phrase, sinon un mot assez long.
  const vocab = unit.words.map((w) => w[0].toLowerCase())
  let idx = words.findIndex((w) => vocab.includes(norm(w)))
  if (idx < 0) idx = words.reduce((best, w, i) => (norm(w).length > norm(words[best]).length ? i : best), 0)
  const missing = words[idx].replace(/[^\p{L}'’-]/gu, '')
  const pool = [...new Set(unit.words.map((w) => w[0]).concat(unit.sentences.flatMap((x) => tokens(x[0]))).map((w) => w.replace(/[^\p{L}'’-]/gu, '')))]
    .filter((w) => w.length > 2 && norm(w) !== norm(missing))
  const lead = /^[¿¡]/.test(en) ? en[0] : ''
  const shown = lead + words.map((w, i) => (i === idx ? w.replace(missing, '___') : w)).join(' ') + (/[?!]$/.test(en) ? en.slice(-1) : '.')
  return { type: 'blank', prompt: shown, translation: fr, options: shuffle([missing, ...shuffle(pool, r).slice(0, 3)], r), answer: missing, full: en }
}
function match(unit, r, offset = 0) {
  const pairs = shuffle(unit.words, r).slice(0, 5)
  return { type: 'match', pairs, offset }
}
function speakEx(s) { return { type: 'speak', say: s[0], answer: s[0], translation: s[1] } }

/** Exercices d'une séance (n = 0 à 4) d'une unité. La 5e séance est la révision de l'unité. */
export function buildSession(unit, n, { speech = true, seed = '' } = {}) {
  const r = rng(`${unit.id}-${n}-${seed}`)
  const S = unit.sentences
  // Chaque séance travaille surtout 5 phrases (glissantes), en revoyant celles des séances précédentes.
  const focus = Array.from({ length: 5 }, (_, i) => S[(n * 3 + i) % S.length])
  const seen = S.slice(0, Math.min(S.length, n * 3 + 5))
  const ex = []
  if (n === 0) {
    ex.push(match(unit, r))
    for (let i = 0; i < 3; i++) ex.push(wordChoice(unit, i + Math.floor(r() * 8), r))
    ex.push(sentenceChoice(unit, focus[0], r, S), sentenceChoice(unit, focus[1], r, S))
    ex.push(build(focus[0], true, r, S), build(focus[1], true, r, S), build(focus[2], false, r, S))
    ex.push(listen(focus[2], r, S, false), blank(focus[3], r, unit), build(focus[3], true, r, S))
  } else if (n < 4) {
    ex.push(match(unit, r))
    ex.push(build(focus[0], true, r, S), build(focus[1], false, r, S), sentenceChoice(unit, focus[2], r, S))
    ex.push(listen(focus[0], r, S, false), blank(focus[2], r, unit), build(focus[2], true, r, S))
    ex.push(listen(focus[3], r, S, n >= 2), build(focus[4], true, r, S), build(focus[3], false, r, S))
    if (speech) ex.push(speakEx(focus[1]))
    ex.push(wordChoice(unit, Math.floor(r() * 8), r))
  } else {
    // Révision de l'unité : plus d'écriture et d'écoute, sur toutes les phrases.
    const mix = shuffle(seen, r).slice(0, 10)
    ex.push(match(unit, r))
    mix.forEach((s, i) => ex.push([build(s, true, r, S), listen(s, r, S, true), build(s, false, r, S), blank(s, r, unit)][i % 4]))
    if (speech) ex.push(speakEx(mix[0]))
  }
  return ex.map((e, i) => ({ ...e, key: `${unit.id}-${n}-${i}` }))
}

/** Examen de fin de niveau : 20 questions sur toutes les unités du niveau. */
export function buildExam(lang, level, seed = '') {
  const units = unitsOf(lang, level)
  const r = rng(`exam-${lang}-${level}-${seed}`)
  const all = units.flatMap((u) => u.sentences.map((s) => ({ s, u })))
  const picks = shuffle(all, r).slice(0, EXAM_SIZE)
  return picks.map(({ s, u }, i) => ({ ...[build(s, true, r, u.sentences), listen(s, r, u.sentences, i % 2 === 0), blank(s, r, u), build(s, false, r, u.sentences), sentenceChoice(u, s, r, u.sentences)][i % 5], key: `exam-${level}-${i}` }))
}

/** Séance d'entraînement (regagner un cœur) : phrases des unités déjà commencées. */
export function buildPractice(lang, done, seed = Date.now()) {
  const r = rng(`practice-${seed}`)
  const units = allUnits(lang).filter((u) => (done[u.id] || 0) > 0)
  const src = units.length ? units : allUnits(lang).slice(0, 1)
  const items = shuffle(src.flatMap((u) => u.sentences.map((s) => ({ s, u }))), r).slice(0, 8)
  return items.map(({ s, u }, i) => ({ ...[build(s, true, r, u.sentences), listen(s, r, u.sentences, false), blank(s, r, u), sentenceChoice(u, s, r, u.sentences)][i % 4], key: `practice-${i}` }))
}

/* ---------- Progression : déblocage ---------- */
export const cleanPath = (p) => {
  const out = { done: {}, exams: [], mocks: {} }
  if (!p || typeof p !== 'object') return out
  for (const [k, v] of Object.entries(p.mocks || {})) if (/^[a-z]{2}-[ABC][12]$/.test(k) && Number.isInteger(v) && v >= 0) out.mocks[k] = Math.min(100, v)
  for (const [k, v] of Object.entries(p.done || {})) if (/^[a-z0-9-]{3,40}$/.test(k) && Number.isInteger(v) && v > 0) out.done[k] = Math.min(SESSIONS_PER_UNIT, v)
  out.exams = [...new Set((Array.isArray(p.exams) ? p.exams : []).filter((x) => /^[a-z]{2}-[ABC][12]$/.test(x)))].sort()
  return out
}
export const mergePath = (a, b) => {
  const x = cleanPath(a), y = cleanPath(b)
  const done = { ...x.done }
  for (const [k, v] of Object.entries(y.done)) done[k] = Math.max(done[k] || 0, v)
  const mocks = { ...x.mocks }
  for (const [k, v] of Object.entries(y.mocks)) mocks[k] = Math.max(mocks[k] || 0, v)
  return cleanPath({ done, exams: [...x.exams, ...y.exams], mocks })
}
const LV = (l) => PATH_LEVELS.indexOf(l)
/** Niveau le plus haut ouvert : examens réussis, ou résultat du test de niveau. */
export function unlockedLevel(lang, path, detected) {
  let top = 0
  for (let i = 0; i < PATH_LEVELS.length - 1; i++) if (path.exams.includes(`${lang}-${PATH_LEVELS[i]}`)) top = Math.max(top, i + 1)
  if (detected && LV(detected) > top) top = LV(detected)
  return PATH_LEVELS[top]
}
/** État de chaque unité d'un niveau : sessions faites, unité ouverte ou non. */
export function levelState(lang, level, path, detected) {
  const open = LV(level) <= LV(unlockedLevel(lang, path, detected))
  const units = unitsOf(lang, level)
  let prevDone = true
  const list = units.map((u) => {
    const done = path.done[u.id] || 0
    const unlocked = open && prevDone
    prevDone = done >= SESSIONS_PER_UNIT
    return { ...u, done, unlocked, complete: done >= SESSIONS_PER_UNIT }
  })
  const allDone = list.length > 0 && list.every((u) => u.complete)
  return { open, units: list, allDone, examPassed: path.exams.includes(`${lang}-${level}`), sessions: list.reduce((n, u) => n + u.done, 0), total: list.length * SESSIONS_PER_UNIT }
}
/** Prochaine séance à faire (pour le bouton « Continuer »). */
export function nextSession(lang, path, detected) {
  for (const level of PATH_LEVELS) {
    const st = levelState(lang, level, path, detected)
    if (!st.open) break
    const u = st.units.find((x) => x.unlocked && !x.complete)
    if (u) return { level, unit: u, n: u.done }
    if (st.units.length && !st.examPassed) return { level, exam: true }
  }
  return null
}

/* ---------- Cœurs (sur cet appareil) ---------- */
const HKEY = 'lf:hearts'
export function readHearts(now = Date.now()) {
  let h = { n: MAX_HEARTS, at: now }
  try { const v = JSON.parse(localStorage.getItem(HKEY) || 'null'); if (v && Number.isFinite(v.n) && Number.isFinite(v.at)) h = v } catch {}
  if (h.n >= MAX_HEARTS) return { n: MAX_HEARTS, at: now, next: null }
  const gained = Math.floor((now - h.at) / (HEART_MINUTES * 60000))
  const n = Math.min(MAX_HEARTS, h.n + gained)
  const at = n >= MAX_HEARTS ? now : h.at + gained * HEART_MINUTES * 60000
  return { n, at, next: n >= MAX_HEARTS ? null : at + HEART_MINUTES * 60000 }
}
export function writeHearts(n, now = Date.now()) {
  const cur = readHearts(now)
  const v = { n: Math.max(0, Math.min(MAX_HEARTS, n)), at: n >= MAX_HEARTS ? now : cur.n >= MAX_HEARTS ? now : cur.at }
  try { localStorage.setItem(HKEY, JSON.stringify(v)) } catch {}
  window.dispatchEvent(new Event('lf:hearts'))
  return readHearts(now)
}

/* ---------- Examen blanc chronométré : écoute, lecture, grammaire ---------- */
/**
 * 8 exercices d'écoute (phrases du niveau), 1 texte à lire (une histoire du niveau, sans audio) avec ses 3 questions,
 * 9 questions de grammaire et de vocabulaire (quiz du niveau). Score sur 100, détaillé par partie.
 */
export function buildMock(lang, level, seed = Date.now()) {
  const r = rng(`mock-${lang}-${level}-${seed}`)
  const units = unitsOf(lang, level)
  const all = units.flatMap((u) => u.sentences.map((s) => ({ s, u })))
  const listenEx = shuffle(all, r).slice(0, 8).map(({ s, u }, i) => ({ ...listen(s, r, u.sentences, i % 2 === 1), section: 'listening' }))
  const stories = storiesOf(lang, level)
  const story = stories[Math.floor(r() * stories.length)]
  const text = story ? story.lines.map((l) => l[0]).join(' ') : ''
  const reading = story ? story.questions.map((q) => ({ type: 'read', passage: text, title: story.title, prompt: q.q, options: q.o, answer: q.o[q.a], section: 'reading' })) : []
  const quiz = shuffle(content(lang).QUIZ[level] || [], r).slice(0, 9).map((q) => ({ type: 'blank', prompt: q.q, options: q.options, answer: q.options[q.answer], translation: q.why ? '' : '', section: 'grammar' }))
  return [...listenEx, ...reading, ...quiz].map((e, i) => ({ ...e, key: `mock-${lang}-${level}-${i}` }))
}
export const MOCK_SECTIONS = { listening: 'Compréhension orale', reading: 'Compréhension écrite', grammar: 'Grammaire et vocabulaire' }
/** Niveau estimé d'après le score de l'examen blanc. */
export const mockVerdict = (score) => (score >= 80 ? 'Niveau acquis' : score >= 60 ? 'Presque acquis' : 'À consolider')
