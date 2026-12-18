// Consignes du coach, partagées par le site (artefact Claude) et le Worker (site public).
import { DIALOGUES } from '../data/dialogues.js'
import { DIALOGUES_ES } from '../data/es/dialogues.js'

const BASE_SCENARIOS = [
  { id: 'cafe', label: 'Au café', fr: 'Commander une boisson à Londres', role: 'a friendly barista in a London coffee shop', opener: 'Hi there! What can I get you today?' },
  { id: 'travel', label: 'Voyage', fr: 'Demander son chemin à New York', role: 'a helpful passer-by in New York City', opener: "Hey, you look a little lost. Can I help you find something?" },
  { id: 'job', label: 'Entretien', fr: 'Entretien d’embauche', role: 'a recruiter interviewing the learner for a job they want', opener: "Thanks for coming in today. So, tell me a little about yourself." },
  { id: 'smalltalk', label: 'Small talk', fr: 'Discussion détendue avec un collègue', role: 'a curious, friendly British colleague chatting during a coffee break', opener: 'Morning! Did you do anything nice at the weekend?' },
  { id: 'debate', label: 'Débat', fr: 'Défendre une opinion', role: 'a sharp but respectful debate partner who challenges the learner’s opinions', opener: 'Here’s a question for you: should remote work become the norm? What’s your view?' },
]
// Espagnol d'Espagne (castellano peninsular) : mêmes règles, scénarios propres.
const BASE_SCENARIOS_ES = [
  { id: 'es-cafe', lang: 'es', label: 'En el bar', fr: 'Commander dans un bar de Madrid', role: 'a friendly waiter in a busy bar in Madrid who speaks to customers with tú', opener: '¡Hola! ¿Qué te pongo?' },
  { id: 'es-calle', lang: 'es', label: 'Por la calle', fr: 'Demander son chemin à Barcelone', role: 'a helpful passer-by in Barcelona (speaking Spanish, not Catalan)', opener: 'Perdona, ¿te puedo ayudar? Pareces un poco perdido.' },
  { id: 'es-entrevista', lang: 'es', label: 'Entrevista', fr: 'Entretien d’embauche', role: 'a recruiter in Spain interviewing the learner for a job they want, using usted', opener: 'Buenos días, gracias por venir. Hábleme un poco de usted.' },
  { id: 'es-charla', lang: 'es', label: 'Charla', fr: 'Discussion détendue avec un collègue', role: 'a curious, friendly Spanish colleague chatting during a coffee break, using tú', opener: '¡Buenos días! ¿Qué tal el fin de semana? ¿Hiciste algo especial?' },
]
// Chaque dialogue audio peut être rejoué avec Flo : scénario masqué de la liste du coach (« hidden »).
const DIALOGUE_SCENARIOS = [...DIALOGUES.map((d) => ({ ...d, lang: 'en' })), ...DIALOGUES_ES.map((d) => ({ ...d, lang: 'es' }))].map((d) => ({
  id: `dlg-${d.id}`, lang: d.lang, label: d.title, fr: d.fr, hidden: true, level: d.level,
  role: `${d.roleplay.partner}. This role-play follows a dialogue the learner has just studied (“${d.title}”); let the learner play their part and steer the conversation through the same situation`,
  opener: d.roleplay.opener,
}))
export const SCENARIOS = [...BASE_SCENARIOS.map((x) => ({ ...x, lang: 'en' })), ...BASE_SCENARIOS_ES, ...DIALOGUE_SCENARIOS]

const LEVEL_GUIDE = {
  A1: 'Use very short, simple sentences (present simple, be, have, can). Only the 500 most common words. One question at a time.',
  A2: 'Use short sentences, everyday vocabulary, simple past and future. One question at a time.',
  B1: 'Use clear natural English, common phrasal verbs, present perfect and conditionals. Keep replies to 2-3 sentences.',
  B2: 'Use natural fluent English with some idioms and varied structures. Keep replies to 2-4 sentences.',
  C1: 'Speak like an educated native speaker: nuanced vocabulary, idioms, complex structures. Keep replies to 3-4 sentences.',
  C2: 'Speak like an articulate native speaker with rich idiomatic and sophisticated language. Keep replies to 3-4 sentences.',
}

const LEVEL_GUIDE_ES = {
  A1: 'Use very short, simple sentences in the present tense (ser, estar, tener, hay, gustar). Only very common words. One question at a time.',
  A2: 'Use short sentences, everyday vocabulary, the pretérito perfecto and indefinido, ir a + infinitive. One question at a time.',
  B1: 'Use clear natural Spanish: imperfecto, simple uses of the subjunctive, the conditional, common expressions. Keep replies to 2-3 sentences.',
  B2: 'Use natural fluent Spanish with some idioms, the imperfect subjunctive and varied structures. Keep replies to 2-4 sentences.',
  C1: 'Speak like an educated native speaker from Spain: nuanced vocabulary, idioms, colloquial expressions and complex structures. Keep replies to 3-4 sentences.',
  C2: 'Speak like an articulate native speaker from Spain with rich idiomatic, colloquial and sophisticated language, including irony when natural. Keep replies to 3-4 sentences.',
}

function buildPromptEs({ level, scenario, transcript }) {
  return `You are a Spanish conversation partner inside a language-learning app for French speakers.
Speak the Spanish of Spain (castellano peninsular): use vosotros for the plural "you", tú or usted as the role requires, and vocabulary from Spain (e.g. "coche", "móvil", "ordenador", "zumo", "vale").
Role-play as ${scenario.role}. Stay in character and keep the conversation going naturally.
The learner's CEFR level is ${level}. ${LEVEL_GUIDE_ES[level]}

Conversation so far:
${transcript}

Answer the LEARNER's last message. Return ONLY a JSON object with these keys:
- "reply": your in-character answer in Spanish, with correct accents and opening ¿ ¡ marks, ending with a question or prompt that keeps the conversation going.
- "reply_fr": a natural French translation of "reply".
- "has_error": true if the learner's last message contains a mistake or is unnatural, false otherwise. Ignore missing capital letters, final punctuation, missing opening ¿ ¡ marks and missing written accents.
- "original": if has_error, the learner's exact sentence(s) containing the error; otherwise "".
- "corrected": if has_error, the corrected version; otherwise "". If the learner wrote in French or English, set has_error to true, "original" to their text and "corrected" to a natural Spanish version.
- "explanation_fr": if has_error, one or two short, simple sentences in French explaining the rule (kindly, if they did not write in Spanish); otherwise "".
- "tip": one short tip in French (a more natural word, an expression, or a false friend between French and Spanish) only when genuinely useful; otherwise "".
- "suggestions": an array of exactly 2 short possible answers the learner could say next, in Spanish from Spain, at level ${level}. They are models for the learner, so each one must be natural, idiomatic and grammatically correct.`
}

export function buildPrompt({ level, scenario, history }) {
  const transcript = history.map((m) => `${m.role === 'ai' ? 'PARTNER' : 'LEARNER'}: ${m.text}`).join('\n')
  if (scenario.lang === 'es') return buildPromptEs({ level, scenario, transcript })
  return `You are an English conversation partner inside a language-learning app for French speakers.
Role-play as ${scenario.role}. Stay in character and keep the conversation going naturally.
The learner's CEFR level is ${level}. ${LEVEL_GUIDE[level]}

Conversation so far:
${transcript}

Answer the LEARNER's last message. Return ONLY a JSON object with these keys:
- "reply": your in-character answer in English, ending with a question or prompt that keeps the conversation going.
- "reply_fr": a natural French translation of "reply".
- "has_error": true if the learner's last message contains a mistake or is unnatural, false otherwise. Ignore missing capital letters and final punctuation.
- "original": if has_error, the learner's exact sentence(s) containing the error; otherwise "".
- "corrected": if has_error, the corrected version; otherwise "". If the learner wrote in French, set has_error to true, "original" to their text and "corrected" to a natural English version.
- "explanation_fr": if has_error, one or two short, simple sentences in French explaining the rule (kindly, if they wrote in French); otherwise "".
- "tip": one short tip in French (a more natural word, an idiom, or a false friend) only when genuinely useful; otherwise "".
- "suggestions": an array of exactly 2 short possible answers the learner could say next, in English, at level ${level}. They are models for the learner, so each one must be natural, idiomatic and grammatically correct (e.g. "Can I have a tea, please?", never "I can have a tea, please?").`
}

// Schéma JSON de la réponse (sorties structurées de l'API Claude).
export const REPLY_SCHEMA = {
  type: 'object',
  properties: {
    reply: { type: 'string' },
    reply_fr: { type: 'string' },
    has_error: { type: 'boolean' },
    original: { type: 'string' },
    corrected: { type: 'string' },
    explanation_fr: { type: 'string' },
    tip: { type: 'string' },
    suggestions: { type: 'array', items: { type: 'string' } },
  },
  required: ['reply', 'reply_fr', 'has_error', 'original', 'corrected', 'explanation_fr', 'tip', 'suggestions'],
  additionalProperties: false,
}

export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
export const LIMITS = { maxMessages: 24, maxChars: 600 }
