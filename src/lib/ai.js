// Accès aux capacités de la page : Claude (sample) et dictée vocale (dictation).
// claude.use() renvoie null si la vue ne peut pas les fournir : on dégrade proprement.
const cache = {}
export function useCapability(name) {
  if (!cache[name]) {
    cache[name] = new Promise((resolve) => {
      const tryUse = (n = 0) => {
        const c = typeof window !== 'undefined' && window.claude
        if (c && typeof c.use === 'function') c.use(name).then(resolve, () => resolve(null))
        else if (n < 20) setTimeout(() => tryUse(n + 1), 250)
        else resolve(null)
      }
      tryUse()
    })
  }
  return cache[name]
}

export const SCENARIOS = [
  { id: 'cafe', label: 'Au café', fr: 'Commander une boisson à Londres', role: 'a friendly barista in a London coffee shop', opener: 'Hi there! What can I get you today?' },
  { id: 'travel', label: 'Voyage', fr: 'Demander son chemin à New York', role: 'a helpful passer-by in New York City', opener: "Hey, you look a little lost. Can I help you find something?" },
  { id: 'job', label: 'Entretien', fr: 'Entretien d’embauche', role: 'a recruiter interviewing the learner for a job they want', opener: "Thanks for coming in today. So, tell me a little about yourself." },
  { id: 'smalltalk', label: 'Small talk', fr: 'Discussion détendue avec un collègue', role: 'a curious, friendly British colleague chatting during a coffee break', opener: 'Morning! Did you do anything nice at the weekend?' },
  { id: 'debate', label: 'Débat', fr: 'Défendre une opinion', role: 'a sharp but respectful debate partner who challenges the learner’s opinions', opener: 'Here’s a question for you: should remote work become the norm? What’s your view?' },
]

const LEVEL_GUIDE = {
  A1: 'Use very short, simple sentences (present simple, be, have, can). Only the 500 most common words. One question at a time.',
  A2: 'Use short sentences, everyday vocabulary, simple past and future. One question at a time.',
  B1: 'Use clear natural English, common phrasal verbs, present perfect and conditionals. Keep replies to 2-3 sentences.',
  B2: 'Use natural fluent English with some idioms and varied structures. Keep replies to 2-4 sentences.',
  C1: 'Speak like an educated native speaker: nuanced vocabulary, idioms, complex structures. Keep replies to 3-4 sentences.',
  C2: 'Speak like an articulate native speaker with rich idiomatic and sophisticated language. Keep replies to 3-4 sentences.',
}

export function buildPrompt({ level, scenario, history }) {
  const transcript = history.map((m) => `${m.role === 'ai' ? 'PARTNER' : 'LEARNER'}: ${m.text}`).join('\n')
  return `You are an English conversation partner inside a language-learning app for French speakers.
Role-play as ${scenario.role}. Stay in character and keep the conversation going naturally.
The learner's CEFR level is ${level}. ${LEVEL_GUIDE[level]}

Conversation so far:
${transcript}

Answer the LEARNER's last message. Return ONLY a JSON object with these keys:
- "reply": your in-character answer in English, ending with a question or prompt that keeps the conversation going.
- "reply_fr": a natural French translation of "reply".
- "correction": null if the learner's last message is correct and natural. Otherwise an object {"original": the learner's exact sentence(s) containing the error, "corrected": the corrected version, "explanation_fr": one or two short sentences in French explaining the rule, simply}. Ignore missing capital letters and final punctuation. If the learner wrote in French, set "original" to their text, "corrected" to a natural English version and explain kindly in French.
- "tip": null, or one short tip in French (a more natural word, an idiom, or a false friend) only when genuinely useful.
- "suggestions": an array of exactly 2 short possible answers the learner could say next, in English, at level ${level}.`
}
