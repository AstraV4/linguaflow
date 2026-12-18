// Registre du contenu par langue : chaque écran lit content(lang) au lieu d'importer une langue précise.
import { LEVELS, LEVEL_IDS, FLASHCARDS, QUIZ, PLACEMENT, PRONUNCIATION, COUNTS } from './content.js'
import { FALSE_FRIENDS, FAQ } from './lessons.js'
import { COURSE, COURSE_COUNT } from './course.js'
import { PRON_LESSONS, PRON_COUNT } from './pronunciation.js'
import { DIALOGUES, DIALOGUE_COUNT } from './dialogues.js'
import { IPA_SYMBOLS } from '../lib/ipa.js'
import { LEVELS_ES, LEVEL_IDS_ES, FLASHCARDS_ES, QUIZ_ES, PLACEMENT_ES, PRONUNCIATION_ES } from './es/content.js'
import { LESSONS_ES, FALSE_FRIENDS_ES } from './es/lessons.js'
import { PRON_LESSONS_ES, IPA_SYMBOLS_ES } from './es/pronunciation.js'
import { DIALOGUES_ES } from './es/dialogues.js'

const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50)
// Identifiants des leçons d'espagnol : « A1-es-… » (distincts de ceux de l'anglais).
const COURSE_ES = Object.fromEntries(Object.entries(LESSONS_ES).map(([lvl, ls]) => [lvl, ls.map((l) => ({ ...l, id: `${lvl}-es-${slug(l.title)}` }))]))
const sum = (obj) => Object.values(obj).reduce((n, l) => n + l.length, 0)
// La FAQ est commune ; la question sur l'accent américain ou britannique ne concerne que l'anglais.
const FAQ_ES = FAQ.filter((f) => !/américain|britannique/i.test(f.q))

const CONTENT = {
  en: {
    LEVELS, LEVEL_IDS, FLASHCARDS, QUIZ, PLACEMENT, PRONUNCIATION, COUNTS, placementStart: LEVEL_IDS.indexOf('B1'),
    COURSE, COURSE_COUNT, FALSE_FRIENDS, FAQ, PRON_LESSONS, PRON_COUNT, DIALOGUES, DIALOGUE_COUNT, IPA_SYMBOLS,
  },
  es: {
    LEVELS: LEVELS_ES, LEVEL_IDS: LEVEL_IDS_ES, FLASHCARDS: FLASHCARDS_ES, QUIZ: QUIZ_ES, PLACEMENT: PLACEMENT_ES, PRONUNCIATION: PRONUNCIATION_ES,
    COUNTS: { flashcards: sum(FLASHCARDS_ES), quiz: sum(QUIZ_ES), placement: sum(PLACEMENT_ES), pronunciation: PRONUNCIATION_ES.length },
    placementStart: LEVEL_IDS_ES.indexOf('A2'),
    COURSE: COURSE_ES, COURSE_COUNT: sum(COURSE_ES), FALSE_FRIENDS: FALSE_FRIENDS_ES, FAQ: FAQ_ES,
    PRON_LESSONS: PRON_LESSONS_ES, PRON_COUNT: PRON_LESSONS_ES.length, DIALOGUES: DIALOGUES_ES, DIALOGUE_COUNT: DIALOGUES_ES.length, IPA_SYMBOLS: IPA_SYMBOLS_ES,
  },
}
export const content = (lang) => CONTENT[lang] || CONTENT.en
export const ALL_LANGS = Object.keys(CONTENT)
/** Toutes les leçons, tous niveaux et toutes langues confondus (badges, révision). */
export const ALL_COURSES = ALL_LANGS.flatMap((l) => Object.values(CONTENT[l].COURSE))
export const ALL_DIALOGUES = ALL_LANGS.flatMap((l) => CONTENT[l].DIALOGUES.map((d) => ({ ...d, lang: l })))
export const ALL_PRON_LESSONS = ALL_LANGS.flatMap((l) => CONTENT[l].PRON_LESSONS.map((x) => ({ ...x, lang: l })))
