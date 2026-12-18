// Programme complet : 8 leçons par niveau (grammaire, vocabulaire, expressions), chacune avec son mini-quiz.
import { LESSONS } from './lessons.js'
import { EXTRA_LESSONS, GRAMMAR_QUIZ } from './lessons-more.js'

const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50)

export const LESSON_TYPES = {
  grammaire: { label: 'Grammaire', cls: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300' },
  vocabulaire: { label: 'Vocabulaire', cls: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300' },
  expressions: { label: 'Expressions', cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' },
}

export const COURSE = Object.fromEntries(Object.keys(LESSONS).map((lvl) => {
  const grammar = LESSONS[lvl].map((l) => ({ type: 'grammaire', ...l, quiz: GRAMMAR_QUIZ[l.title] || [] }))
  const all = [...grammar, ...(EXTRA_LESSONS[lvl] || [])].map((l) => ({ ...l, id: `${lvl}-${slug(l.title)}` }))
  return [lvl, all]
}))
export const COURSE_COUNT = Object.values(COURSE).reduce((n, l) => n + l.length, 0)
