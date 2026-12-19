import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { BookOpenCheck, Volume2, X, Check, ArrowRight, Shuffle, ChevronDown, ListChecks, RotateCcw } from 'lucide-react'
import { SectionHead, Button, LiquidBar } from './ui.jsx'
import Mascot from './Mascot.jsx'
import { useApp, scrollToId } from '../lib/store.jsx'
import { LESSON_TYPES } from '../data/course.js'
import Path from './Path.jsx'
import Quests from './Quests.jsx'
import { hasPath } from '../lib/path.js'
import { useContent } from '../lib/useContent.js'
import { speak } from '../lib/speech.js'
import { keys as reviewKeys } from '../lib/review.js'
import { floRight, floWrong, floSay } from '../lib/flo.js'

function Say({ text, label }) {
  return (
    <button type="button" onClick={() => speak(text)} aria-label={label || `Écouter « ${text} »`}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-line/5 text-muted transition-colors hover:bg-indigo-500 hover:text-white">
      <Volume2 size={15} />
    </button>
  )
}

/* ---------- Cours : 8 leçons par niveau, avec mini-quiz ---------- */
const shuffleOpts = (arr) => {
  const a = arr.map((v, i) => [Math.random(), v, i]).sort((x, y) => x[0] - y[0])
  return a.map(([, v, i]) => ({ v, i }))
}

function LessonQuiz({ lesson, done, onDone }) {
  const { addXp, addMistake } = useApp()
  const [round, setRound] = useState(0)
  const [picked, setPicked] = useState({})
  // Ordre des réponses mélangé à chaque tentative, pour qu'on ne retienne pas la position.
  const qs = useMemo(() => lesson.quiz.map((q) => ({ ...q, opts: shuffleOpts(q.o) })), [lesson, round]) // eslint-disable-line react-hooks/exhaustive-deps
  const answered = Object.keys(picked).length
  const score = qs.filter((q, i) => picked[i] === q.a).length
  const finished = answered === qs.length
  const passed = finished && score >= Math.ceil(qs.length * 2 / 3)

  const pick = (qi, oi) => {
    if (picked[qi] !== undefined) return
    const next = { ...picked, [qi]: oi }
    setPicked(next)
    if (oi === qs[qi].a) { addXp(5); floRight() }
    else { addMistake(reviewKeys.lesson(lesson.id, qi)); floWrong() }
    if (Object.keys(next).length === qs.length) {
      const sc = qs.filter((q, i) => next[i] === q.a).length
      if (sc >= Math.ceil(qs.length * 2 / 3) && !done) { addXp(10); onDone(); setTimeout(() => floSay('cheer', 'Leçon validée ! +10 XP 🎉'), 900) }
    }
  }

  return (
    <div className="mt-5 rounded-2xl border border-line/10 bg-line/[0.03] p-4 sm:p-5">
      <p className="flex items-center gap-2 font-display font-bold"><ListChecks size={17} className="text-indigo-500" />Vérifiez que vous avez compris</p>
      <ol className="mt-3 grid gap-4">
        {qs.map((q, qi) => {
          const p = picked[qi]
          return (
            <li key={`${round}-${qi}`}>
              <p className="text-[15px] font-medium">{qi + 1}. {q.q}</p>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                {q.opts.map(({ v, i }) => {
                  const state = p === undefined ? 'idle' : i === q.a ? 'ok' : i === p ? 'ko' : 'off'
                  return (
                    <button key={i} type="button" disabled={p !== undefined} onClick={() => pick(qi, i)}
                      className={`flex min-h-[44px] items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm transition-colors ${
                        state === 'idle' ? 'border-line/10 hover:border-indigo-500/60 hover:bg-indigo-500/10'
                        : state === 'ok' ? 'border-emerald-500/60 bg-emerald-500/15 font-semibold'
                        : state === 'ko' ? 'border-rose-500/60 bg-rose-500/15'
                        : 'border-line/10 opacity-50'}`}>
                      {state === 'ok' && <Check size={15} className="shrink-0 text-emerald-500" />}
                      {state === 'ko' && <X size={15} className="shrink-0 text-rose-500" />}
                      <span>{v}</span>
                    </button>
                  )
                })}
              </div>
              {p !== undefined && (
                <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="mt-2 text-sm text-muted">
                  <span className={p === q.a ? 'font-semibold text-emerald-600 dark:text-emerald-400' : 'font-semibold text-rose-600 dark:text-rose-400'}>{p === q.a ? 'Bonne réponse. ' : 'Pas tout à fait. '}</span>{q.why}
                </motion.p>
              )}
            </li>
          )
        })}
      </ol>
      {finished && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          className={`mt-4 flex flex-wrap items-center gap-3 rounded-xl p-3 ${passed ? 'bg-emerald-500/10' : 'bg-amber-500/10'}`}>
          <Mascot mood={passed ? 'cheer' : 'think'} className="h-14 w-12 shrink-0" title="Flo" />
          <p className="flex-1 text-sm"><b>{score} / {qs.length}</b> — {passed ? (done ? 'Leçon terminée. Bravo !' : 'Bravo !') : 'Relisez la règle et les exemples, puis retentez votre chance.'}</p>
          <button type="button" onClick={() => { setPicked({}); setRound((r) => r + 1) }}
            className="chip min-h-[40px] w-full justify-center bg-line/5 !px-3 font-semibold hover:bg-line/10 sm:w-auto"><RotateCcw size={14} />Recommencer</button>
        </motion.div>
      )}
    </div>
  )
}

function LessonCard({ x, n, color, open, onToggle, done, onDone }) {
  const T = LESSON_TYPES[x.type]
  return (
    <article className={`glass overflow-hidden rounded-3xl transition-shadow ${open ? 'ring-1 ring-indigo-500/40' : ''}`}>
      <button type="button" onClick={onToggle} aria-expanded={open}
        className="flex w-full items-center gap-3 p-4 text-left sm:gap-4 sm:p-5">
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold text-white ${done ? 'bg-emerald-500' : ''}`}
          style={done ? undefined : { background: `linear-gradient(135deg, ${color}, #6366F1)` }}>
          {done ? <Check size={18} /> : n}
        </span>
        <span className="min-w-0 flex-1">
          <span className={`chip !px-2 !py-0.5 text-[11px] ${T.cls}`}>{T.label}</span>
          <span className="mt-1 block font-display text-[17px] font-extrabold leading-tight sm:text-lg">{x.title}</span>
        </span>
        <ChevronDown size={20} className={`shrink-0 text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .25 }} className="px-4 pb-5 sm:px-6">
          <p className="text-[15px] leading-relaxed text-muted">{x.rule}</p>
          <ul className="mt-4 grid gap-2 md:grid-cols-2">
            {x.examples.map(([en, fr]) => (
              <li key={en} className="flex items-start gap-3 rounded-2xl bg-line/[0.04] p-3">
                <Say text={en.replace(/[“”]/g, '')} label={`Écouter « ${en} »`} />
                <div><p className="font-medium">{en}</p><p className="text-sm text-muted">{fr}</p></div>
              </li>
            ))}
          </ul>
          <div className="mt-4 grid gap-1.5 rounded-2xl border border-line/10 p-3 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">L’erreur typique</p>
            <p className="flex items-start gap-2"><X size={16} className="mt-0.5 shrink-0 text-rose-500" /><span className="text-muted line-through decoration-rose-500/60">{x.mistake[0]}</span></p>
            <p className="flex items-start gap-2"><Check size={16} className="mt-0.5 shrink-0 text-emerald-500" /><span className="font-medium">{x.mistake[1]}</span></p>
          </div>
          {x.quiz.length > 0 && <LessonQuiz lesson={x} done={done} onDone={onDone} />}
        </motion.div>
      )}
    </article>
  )
}

export function Lessons({ app = false }) {
  const { level, setLevel, lessonsDone, completeLesson, lang } = useApp()
  // Anglais : le parcours en séances d'exercices ; les leçons deviennent des fiches de grammaire.
  const withPath = hasPath(lang)
  const [view, setView] = useState('path')
  const [type, setType] = useState('all')
  const [open, setOpen] = useState(null)
  const { LEVELS, COURSE, COURSE_COUNT } = useContent()
  const L = LEVELS.find((l) => l.id === level) || LEVELS[0]
  const all = COURSE[level] || []
  const list = type === 'all' ? all : all.filter((x) => x.type === type)
  const doneHere = all.filter((x) => lessonsDone.includes(x.id)).length
  const train = () => { window.dispatchEvent(new CustomEvent('lf:mode', { detail: 'quiz' })); scrollToId('labo') }
  const toggle = (id) => setOpen((o) => (o === id ? null : id))
  // Ouverture directe d'une leçon (bouton « Continuer » de l'application).
  useEffect(() => {
    const f = (e) => {
      const id = e.detail
      setType('all'); setLevel(id.slice(0, 2)); setOpen(id)
      setTimeout(() => document.querySelector(`[data-lesson="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150)
    }
    window.addEventListener('lf:lesson', f); return () => window.removeEventListener('lf:lesson', f)
  }, [setLevel])

  return (
    <section id="cours" className="relative py-24 sm:py-32">
      <div className="wrap">
        {withPath ? (
          <SectionHead icon={BookOpenCheck} eyebrow="Cours" title={<>Ton parcours, <span className="grad-text">séance après séance</span></>}
            sub="Des séances courtes et variées : associer, traduire, écouter, parler. Chaque unité se termine par une révision, et chaque niveau par un examen pour passer au suivant." />
        ) : (
          <SectionHead icon={BookOpenCheck} eyebrow="Cours" title={<>{COURSE_COUNT} leçons, <span className="grad-text">du {LEVELS[0].id} au {LEVELS.at(-1).id}</span></>}
            sub="Grammaire, vocabulaire et expressions : la règle expliquée en français, des exemples à écouter, l’erreur typique des francophones et un mini-quiz pour vérifier." />
        )}
        {withPath && (
          <div role="tablist" aria-label="Affichage du cours" className="mx-auto mb-6 flex w-max gap-1.5 rounded-2xl border border-line/10 p-1">
            {[['path', 'Parcours'], ['fiches', 'Fiches de grammaire']].map(([id, label]) => (
              <button key={id} type="button" role="tab" aria-selected={view === id} onClick={() => setView(id)}
                className={`min-h-[42px] rounded-xl px-4 text-sm font-bold ${view === id ? 'bg-indigo-500 text-white' : 'text-muted hover:text-fg'}`}>{label}</button>
            ))}
          </div>
        )}
        {withPath && view === 'path' ? <div className="mx-auto max-w-xl">{!app && <Quests className="mb-6" />}<Path app={app} /></div> : (<>

        <div className="no-scrollbar -mx-4 mb-6 overflow-x-auto px-4 pt-2 -mt-2">
          <div role="tablist" aria-label="Niveau des leçons" className="mx-auto flex w-max gap-1.5">
            {LEVELS.map((l) => {
              const d = (COURSE[l.id] || []).filter((x) => lessonsDone.includes(x.id)).length
              return (
                <button key={l.id} role="tab" aria-selected={l.id === level} onClick={() => { setLevel(l.id); setOpen(null) }}
                  className={`relative min-h-[44px] rounded-xl px-4 font-display text-base font-extrabold transition-colors ${l.id === level ? 'text-white shadow-lg' : 'border border-line/10 text-muted hover:text-fg'}`}
                  style={l.id === level ? { background: `linear-gradient(135deg, ${l.color}, #6366F1)` } : undefined}>
                  {l.id}
                  {d > 0 && <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-500 px-1 text-[10px] text-white">{d}</span>}
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
          <aside className="lesson-aside glass flex flex-row items-center gap-4 rounded-3xl p-5 lg:sticky lg:top-28 lg:flex-col lg:items-start lg:self-start">
            <Mascot mood={doneHere === all.length && all.length ? 'cheer' : 'think'} className="h-28 w-24 shrink-0 lg:h-40 lg:w-36" title="Flo" />
            <div className="min-w-0 flex-1 lg:w-full">
              <p className="font-display text-lg font-extrabold">{L.id} · {L.name}</p>
              <div className="mt-2 flex items-center justify-between text-sm"><span className="text-muted">Leçons terminées</span><span className="font-semibold tabular-nums">{doneHere} / {all.length}</span></div>
              <LiquidBar value={all.length ? (doneHere / all.length) * 100 : 0} className="mt-1.5 h-2.5" />
              <p className="mt-3 hidden text-sm text-muted lg:block">Une leçon est validée avec au moins 2 bonnes réponses sur 3 au quiz (+5 XP par bonne réponse, +10 XP à la validation).</p>
              <Button onClick={train} variant="ghost" className="mt-4 !px-4 !py-2.5 text-sm">Quiz express {L.id} <ArrowRight size={15} /></Button>
            </div>
          </aside>

          <div>
            <div className="no-scrollbar -mx-4 mb-3 overflow-x-auto px-4 lg:mx-0 lg:px-0">
              <div className="flex w-max gap-2" role="group" aria-label="Filtrer par type de leçon">
                {[['all', 'Toutes'], ...Object.entries(LESSON_TYPES).map(([k, v]) => [k, v.label])].map(([k, label]) => {
                  const count = k === 'all' ? all.length : all.filter((x) => x.type === k).length
                  return (
                    <button key={k} type="button" aria-pressed={type === k} onClick={() => setType(k)}
                      className={`chip min-h-[40px] !px-3.5 text-sm transition-colors ${type === k ? 'bg-indigo-500 text-white' : 'border border-line/10 text-muted hover:text-fg'}`}>
                      {label} <span className="opacity-70">{count}</span>
                    </button>
                  )
                })}
              </div>
            </div>
            <div key={level + type} className="grid gap-3">
              {list.map((x) => (
                <motion.div key={x.id} data-lesson={x.id} style={{ scrollMarginTop: 80 }} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .3, delay: Math.min(all.indexOf(x), 8) * .03 }}>
                  <LessonCard x={x} n={all.indexOf(x) + 1} color={L.color} open={open === x.id} onToggle={() => toggle(x.id)}
                    done={lessonsDone.includes(x.id)} onDone={() => completeLesson(x.id)} />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
        </>)}
      </div>
    </section>
  )
}

/* ---------- Faux amis ---------- */
export function FalseFriends() {
  const [open, setOpen] = useState(() => new Set())
  const [all, setAll] = useState(false)
  const { FALSE_FRIENDS } = useContent()
  const [order, setOrder] = useState(FALSE_FRIENDS)
  useEffect(() => { setOrder(FALSE_FRIENDS); setOpen(new Set()); setAll(false) }, [FALSE_FRIENDS])
  const list = all ? order : order.slice(0, 8)
  const toggle = (w) => setOpen((s) => { const n = new Set(s); n.has(w) ? n.delete(w) : n.add(w); return n })
  const shuffle = () => { setOrder((o) => [...o].sort(() => Math.random() - .5)); setOpen(new Set()) }

  return (
    <section id="faux-amis" className="relative py-24 sm:py-28">
      <div className="wrap">
        <SectionHead icon={Shuffle} eyebrow="Faux amis" title={<>Ils se ressemblent, <span className="grad-text">mais ne disent pas la même chose</span></>}
          sub="Les pièges les plus fréquents des francophones. Devinez le vrai sens, puis touchez la carte pour vérifier." />

        <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-4">
          {list.map((f) => {
            const on = open.has(f.en)
            return (
              <div key={f.en} className={`glass relative flex min-h-[176px] flex-col rounded-3xl p-5 transition-colors ${on ? 'ring-1 ring-emerald-500/40' : ''}`}>
                <button type="button" onClick={() => toggle(f.en)} aria-expanded={on} className="absolute inset-0 rounded-3xl" aria-label={`${on ? 'Masquer' : 'Révéler'} le sens de « ${f.en} »`} />
                <div className="pointer-events-none relative flex items-start justify-between gap-2">
                  <p className="font-display text-2xl font-extrabold">{f.en}</p>
                  <span className="chip shrink-0 bg-rose-500/10 text-rose-600 dark:text-rose-400">≠ {f.not}</span>
                </div>
                {on ? (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="relative mt-3 flex flex-1 flex-col text-sm">
                    <p><span className="font-semibold text-emerald-600 dark:text-emerald-400">= {f.means}</span></p>
                    <p className="mt-1 text-muted">« {f.not} » se dit <b className="text-fg">{f.say}</b>.</p>
                    <div className="mt-auto flex items-center gap-2 pt-3">
                      <span className="pointer-events-auto relative z-10"><Say text={f.ex} /></span>
                      <p className="italic">{f.ex}</p>
                    </div>
                  </motion.div>
                ) : (
                  <p className="pointer-events-none relative mt-auto text-sm text-muted">Que veut dire « {f.en} » ? <span className="font-semibold text-indigo-600 dark:text-indigo-400">Touchez pour voir</span></p>
                )}
              </div>
            )
          })}
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {!all && <Button variant="ghost" onClick={() => setAll(true)}>Voir les {FALSE_FRIENDS.length} faux amis <ChevronDown size={16} /></Button>}
          <Button variant="ghost" onClick={shuffle}><Shuffle size={16} />Mélanger</Button>
        </div>
      </div>
    </section>
  )
}

/* ---------- Questions fréquentes ---------- */
export function Faq() {
  const { FAQ } = useContent()
  return (
    <section id="faq" className="relative py-24 sm:py-28">
      <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.4fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHead center={false} eyebrow="Questions fréquentes" title={<>Tout ce qu’il faut savoir <span className="grad-text">avant de commencer</span></>}
            sub="Une autre question ? Le coach IA répond aussi à vos questions de grammaire, en français." />
          <Mascot mood="happy" className="mt-6 hidden h-48 w-44 lg:block" title="Flo" />
        </div>
        <div className="grid gap-3">
          {FAQ.map((f) => (
            <details key={f.q} className="glass group rounded-2xl px-5 py-1 open:pb-4">
              <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
                {f.q}
                <ChevronDown size={18} className="shrink-0 text-muted transition-transform group-open:rotate-180" />
              </summary>
              <p className="text-[15px] leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
