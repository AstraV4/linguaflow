import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, X, ArrowRight, Volume2, Brain, CalendarClock, Trophy, Eye, RotateCcw } from 'lucide-react'
import { Button, LiquidBar } from './ui.jsx'
import Mascot from './Mascot.jsx'
import { useApp } from '../lib/store.jsx'
import { speak } from '../lib/speech.js'
import { celebrate } from '../lib/fx.js'
import { content, ALL_LANGS, ALL_PRON_LESSONS, ALL_DIALOGUES } from '../data/index.js'
import { pronQuestions, prepareQuestion } from './Pronunciation.jsx'
import { slug, reviewStats, dueKeys, pendingKeys, MASTERED, INTERVALS } from '../lib/review.js'
import { dayKey } from '../lib/days.js'
import { floRight, floWrong } from '../lib/flo.js'
import { track } from '../lib/analytics.js'
import { sfx } from '../lib/sfx.js'

const SESSION = 15
const shuffle = (a) => a.map((v, i) => [Math.random(), v, i]).sort((x, y) => x[0] - y[0]).map(([, v, i]) => ({ v, i }))
const fmtDay = (d) => new Date(`${d}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })

// Retrouve l'exercice d'origine à partir de sa clé de révision.
// Langue et niveau d'une clé « F:A1:… » (anglais) ou « F:esA1:… » (autres langues).
const splitLevel = (a) => (/^[a-z]{2}[ABC][12]$/.test(a) ? [a.slice(0, 2), a.slice(2)] : ['en', a])
const FLAG = { en: '🇬🇧', es: '🇪🇸' }
// Retrouve l'exercice d'origine à partir de sa clé de révision (toutes langues confondues).
function resolve(key) {
  const [kind, a, ...rest] = key.split(':')
  const b = rest.join(':')
  if (kind === 'L') {
    const lvl = a.slice(0, 2)
    for (const lang of ALL_LANGS) {
      const lesson = (content(lang).COURSE[lvl] || []).find((l) => l.id === a)
      const q = lesson?.quiz[+b]
      if (q) return { kind: 'mcq', lang, source: `${FLAG[lang]} Leçon ${lvl} · ${lesson.title}`, q: q.q, o: q.o, a: q.a, why: q.why }
    }
    return null
  }
  if (kind === 'Q') {
    const [lang, lvl] = splitLevel(a)
    const q = (content(lang).QUIZ[lvl] || []).find((x) => slug(x.q) === b)
    return q && { kind: 'mcq', lang, source: `${FLAG[lang]} Quiz express ${lvl}`, q: q.q, o: q.options, a: q.answer, why: q.why, full: q.q.replace('___', q.options[q.answer]) }
  }
  if (kind === 'P') {
    const lesson = ALL_PRON_LESSONS.find((l) => l.id === a)
    const item = lesson && pronQuestions(lesson)[+b]
    if (!item) return null
    const q = prepareQuestion(item)
    return { kind: 'mcq', lang: lesson.lang, source: `${FLAG[lesson.lang]} Prononciation · ${lesson.title}`, ...q }
  }
  if (kind === 'D') {
    const d = ALL_DIALOGUES.find((x) => x.id === a)
    const q = d?.questions[+b]
    return q && { kind: 'mcq', lang: d.lang, source: `${FLAG[d.lang]} Dialogue ${d.level} · ${d.title}`, q: q.q, o: q.o, a: q.a, why: q.why }
  }
  if (kind === 'F') {
    const [lang, lvl] = splitLevel(a)
    const c = (content(lang).FLASHCARDS[lvl] || []).find((x) => slug(x.en) === b)
    return c && { kind: 'card', lang, source: `${FLAG[lang]} Flashcard ${lvl}`, ...c }
  }
  return null
}

function Item({ item, accent, onAnswer }) {
  const [picked, setPicked] = useState(null)
  const [shown, setShown] = useState(false)
  const opts = useMemo(() => (item.kind === 'mcq' ? shuffle(item.o) : []), [item])
  const done = item.kind === 'mcq' ? picked != null : shown
  const [self, setSelf] = useState(null)

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .3 }} className="glass rounded-3xl p-5 sm:p-7">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{item.source}</p>
      {item.kind === 'mcq' ? (
        <>
          <div className="mt-2 flex items-center gap-3">
            {item.say && (
              <button type="button" onClick={() => speak(item.say, { accent, lang: item.lang, rate: .85 })} aria-label="Écouter"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-500 text-white shadow-md"><Volume2 size={20} /></button>
            )}
            <p className="font-display text-xl font-bold leading-snug sm:text-2xl">{item.q}</p>
          </div>
          <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {opts.map(({ v, i }) => {
              const st = picked == null ? 'idle' : i === item.a ? 'ok' : i === picked ? 'ko' : 'off'
              return (
                <button key={i} type="button" disabled={picked != null} onClick={() => setPicked(i)}
                  className={`flex min-h-[52px] items-center gap-2 rounded-2xl border px-4 py-3 text-left font-semibold transition-colors ${
                    st === 'idle' ? 'border-line/10 bg-line/[0.04] hover:border-indigo-400/60 hover:bg-indigo-500/10'
                    : st === 'ok' ? 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    : st === 'ko' ? 'border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-400' : 'border-line/5 opacity-40'}`}>
                  {st === 'ok' && <Check size={17} className="shrink-0" />}{st === 'ko' && <X size={17} className="shrink-0" />}{v}
                </button>
              )
            })}
          </div>
          {picked != null && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={`mt-4 rounded-2xl border p-4 ${picked === item.a ? 'border-emerald-500/30 bg-emerald-500/10' : 'border-rose-500/30 bg-rose-500/10'}`}>
              <p className="font-display font-bold">{picked === item.a ? 'Bonne réponse !' : `Réponse : ${item.o[item.a]}`}</p>
              <p className="mt-1 text-[15px]">{item.why}</p>
              {item.full && (
                <button type="button" onClick={() => speak(item.full, { accent, lang: item.lang })} className="mt-2 inline-flex items-center gap-2 text-sm text-muted hover:text-fg">
                  <Volume2 size={15} />{item.full}
                </button>
              )}
            </motion.div>
          )}
        </>
      ) : (
        <>
          <div className="mt-3 flex items-center gap-3">
            <p className="font-display text-4xl font-extrabold">{item.en}</p>
            <button type="button" onClick={() => speak(item.en, { accent, lang: item.lang })} aria-label={`Écouter « ${item.en} »`}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-500 text-white"><Volume2 size={17} /></button>
          </div>
          <p className="mt-1 font-mono text-cyan-600 dark:text-cyan-400">{item.ipa}</p>
          <p className="mt-3 text-sm text-muted">Que veut dire ce mot ? Répondez dans votre tête, puis vérifiez.</p>
          {!shown ? (
            <Button variant="ghost" className="mt-4" onClick={() => setShown(true)}><Eye size={16} />Voir la réponse</Button>
          ) : (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-2xl border border-line/10 bg-line/[0.04] p-4">
              <p className="font-display text-2xl font-extrabold">{item.fr}</p>
              <button type="button" onClick={() => speak(item.ex, { accent, lang: item.lang })} className="mt-2 flex items-start gap-2 text-left">
                <Volume2 size={15} className="mt-1 shrink-0 text-indigo-500" /><span><span className="font-medium">{item.ex}</span><br /><span className="text-sm text-muted">{item.exFr}</span></span>
              </button>
              {self == null && (
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Button variant="ghost" onClick={() => setSelf(false)}><X size={16} className="text-rose-500" />Je ne savais pas</Button>
                  <Button variant="success" onClick={() => setSelf(true)}><Check size={16} />Je savais</Button>
                </div>
              )}
            </motion.div>
          )}
        </>
      )}
      {done && (item.kind === 'mcq' || self != null) && (
        <Button className="mt-5 w-full sm:w-auto" onClick={() => onAnswer(item.kind === 'mcq' ? picked === item.a : self)}>Suivant <ArrowRight size={16} /></Button>
      )}
    </motion.div>
  )
}

export default function Review({ accent }) {
  const { review, gradeReview, addXp, bumpQuest } = useApp()
  const today = dayKey()
  const stats = reviewStats(review, today)
  const [session, setSession] = useState(null) // { keys, i, ok, practice }

  const start = (practice) => {
    const ks = (practice ? pendingKeys(review) : dueKeys(review, today)).filter((k) => resolve(k)).slice(0, SESSION)
    setSession({ keys: ks, items: ks.map(resolve), i: 0, ok: 0, practice })
  }
  const answer = (correct) => {
    const key = session.keys[session.i]
    if (!session.practice) { gradeReview(key, correct); track('review'); bumpQuest('review'); if (correct) addXp(5) }
    sfx(correct ? 'right' : 'wrong')
    if (correct) floRight(); else floWrong('On la reverra demain, promis.')
    const next = { ...session, i: session.i + 1, ok: session.ok + (correct ? 1 : 0) }
    if (next.i >= next.keys.length && next.ok === next.keys.length) celebrate()
    setSession(next)
  }

  if (session && session.i < session.keys.length) {
    const key = session.keys[session.i]
    const item = session.items[session.i]
    return (
      <div className="mx-auto max-w-3xl">
        <div className="mb-3 flex items-center justify-between text-sm text-muted">
          <span>{session.practice ? 'Entraînement libre' : 'Révision du jour'} · {session.i + 1} / {session.keys.length}</span>
          <button type="button" onClick={() => setSession(null)} className="hover:text-fg">Arrêter</button>
        </div>
        <LiquidBar value={(session.i / session.keys.length) * 100} className="h-2.5" />
        <div className="mt-5"><Item key={key + session.i} item={item} accent={accent} onAnswer={answer} /></div>
      </div>
    )
  }

  const finished = session && session.keys.length > 0
  return (
    <div className="mx-auto grid max-w-4xl gap-5 md:grid-cols-[1fr_1.1fr] md:items-center">
      <div className="flex flex-col items-center text-center md:items-start md:text-left">
        <Mascot mood={finished ? 'cheer' : stats.due ? 'wave' : 'happy'} className="review-intro h-40 w-36" title="Flo" />
        {finished ? (
          <>
            <p className="mt-2 font-display text-2xl font-extrabold">{session.ok} / {session.keys.length} {session.practice ? '' : `· +${session.ok * 5} XP`}</p>
            <p className="mt-1 text-muted">{session.practice ? 'Entraînement terminé. Les dates de révision ne changent pas : elles ne comptent que le jour prévu.' : 'Révision terminée. Les éléments réussis reviendront plus tard, les autres demain.'}</p>
          </>
        ) : (
          <>
            <p className="review-intro mt-2 font-display text-2xl font-extrabold">{stats.due ? `${stats.due} élément${stats.due > 1 ? 's' : ''} à réviser aujourd’hui` : 'Rien à réviser aujourd’hui'}</p>
            <p className="review-intro mt-1 text-muted">{stats.due || stats.later ? 'Vos erreurs reviennent au bon moment : le lendemain, puis à J+3, puis à J+7.' : 'Faites des quiz, des leçons ou des flashcards : chaque erreur sera ajoutée ici automatiquement.'}</p>
          </>
        )}
        <div className="mt-5 flex flex-wrap justify-center gap-2 md:justify-start">
          {stats.due > 0 && <Button onClick={() => start(false)}><Brain size={16} />{finished ? 'Continuer' : 'Commencer la révision'}</Button>}
          {stats.due === 0 && stats.later > 0 && <Button variant="ghost" onClick={() => start(true)}><RotateCcw size={16} />S’entraîner en avance</Button>}
        </div>
      </div>

      <div className="grid gap-3">
        <div className="grid grid-cols-3 gap-3">
          {[['Aujourd’hui', stats.due, 'text-rose-500', Brain], ['Plus tard', stats.later, 'text-cyan-500', CalendarClock], ['Maîtrisés', stats.mastered, 'text-emerald-500', Trophy]].map(([label, n, cls, Icon]) => (
            <div key={label} className="glass rounded-2xl p-3 text-center sm:p-4">
              <Icon size={18} className={`mx-auto ${cls}`} />
              <p className="mt-1 font-display text-2xl font-extrabold tabular-nums">{n}</p>
              <p className="text-xs text-muted">{label}</p>
            </div>
          ))}
        </div>
        {stats.next && stats.due === 0 && <p className="text-center text-sm text-muted">Prochaine révision : <b className="text-fg">{fmtDay(stats.next)}</b></p>}
        <div className="glass rounded-2xl p-4 text-sm">
          <p className="font-display font-bold">Comment ça marche</p>
          <ol className="mt-2 grid gap-1.5 text-muted">
            <li><b className="text-fg">1.</b> Une erreur (quiz de leçon, quiz express ou flashcard « À revoir ») entre dans la file.</li>
            <li><b className="text-fg">2.</b> Elle revient le lendemain. Réussie, elle revient à J+{INTERVALS[1]}, puis à J+{INTERVALS[2]}.</li>
            <li><b className="text-fg">3.</b> Après {MASTERED} bonnes réponses d’affilée, elle est maîtrisée. Une erreur la renvoie au départ.</li>
          </ol>
        </div>
      </div>
    </div>
  )
}
