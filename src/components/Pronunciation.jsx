import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Mic, Square, Volume2, Snail, Check, X, Headphones, AudioLines, RotateCcw, ChevronLeft, Lightbulb, AlertTriangle, Play, Loader2 } from 'lucide-react'
import { SectionHead, Button } from './ui.jsx'
import Mascot from './Mascot.jsx'
import { useApp } from '../lib/store.jsx'
import { speak, stopSpeaking, speechSupported } from '../lib/speech.js'
import { recognize, stopRecognizing, matchScore, canRecognize, canRecord, createRecorder } from '../lib/listen.js'
import { keys as reviewKeys } from '../lib/review.js'
import { floRight, floWrong, floSay } from '../lib/flo.js'
import { useContent, useLang } from '../lib/useContent.js'

const PASS = 0.7 // 70 % de bonnes réponses pour valider une leçon
const shuffle = (a) => a.map((v, i) => [Math.random(), v, i]).sort((x, y) => x[0] - y[0]).map(([, v, i]) => ({ v, i }))

/** Questions d'une leçon : paires minimales (à l'écoute) puis questions complémentaires. Ordre stable (clés de révision). */
export function pronQuestions(lesson) {
  return [
    ...lesson.pairs.map((p) => ({ kind: 'pair', q: 'Quel mot entends-tu ?', o: p })),
    ...lesson.quiz.map((x) => ({ kind: 'mcq', ...x })),
  ]
}
/** Prépare une question à poser : pour une paire, tire au sort le mot prononcé. */
export function prepareQuestion(item) {
  if (item.kind === 'pair') {
    const a = Math.random() < .5 ? 0 : 1
    return { q: item.q, o: item.o, a, say: item.o[a], why: `Le mot prononcé était « ${item.o[a]} » (et non « ${item.o[1 - a]} »).` }
  }
  return { q: item.q, o: item.o, a: item.a, why: item.why, say: item.say }
}

function SayButton({ text, accent, slow, label, className = '' }) {
  const [on, setOn] = useState(false)
  return (
    <button type="button" onClick={() => speak(text, { accent, rate: slow ? .6 : .9, onStart: () => setOn(true), onEnd: () => setOn(false) })}
      aria-label={label || `Écouter « ${text} »`}
      className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-500 text-white shadow-md ${className}`}>
      {on && <span className="absolute inset-0 animate-ping rounded-full bg-indigo-400/50" />}
      <Volume2 size={18} className="relative" />
    </button>
  )
}

/* ---------- Quiz à l'écoute ---------- */
function ListenQuiz({ lesson, accent, done, onPassed }) {
  const { addXp, addMistake } = useApp()
  const base = useMemo(() => pronQuestions(lesson), [lesson])
  const [round, setRound] = useState(0)
  const qs = useMemo(() => base.map((item) => { const p = prepareQuestion(item); return { ...p, opts: shuffle(p.o) } }), [base, round])
  const [picked, setPicked] = useState({})
  const answered = Object.keys(picked).length
  const score = qs.filter((q, i) => picked[i] === q.a).length
  const finished = answered === qs.length
  const passed = finished && score / qs.length >= PASS

  const pick = (i, oi) => {
    if (picked[i] !== undefined) return
    const next = { ...picked, [i]: oi }
    setPicked(next)
    if (oi === qs[i].a) { addXp(5); floRight() } else { addMistake(reviewKeys.pron(lesson.id, i)); floWrong('Je la garde pour ta révision de demain.') }
    if (Object.keys(next).length === qs.length) {
      const sc = qs.filter((q, k) => next[k] === q.a).length
      if (sc / qs.length >= PASS && !done) { addXp(10); onPassed(); setTimeout(() => floSay('cheer', `Leçon « ${lesson.sound} » validée ! +10 XP 🎉`), 800) }
    }
  }

  return (
    <div>
      <ol className="grid gap-4">
        {qs.map((q, i) => {
          const p = picked[i]
          return (
            <li key={`${round}-${i}`} className="rounded-2xl border border-line/10 p-3 sm:p-4">
              <div className="flex items-center gap-3">
                {q.say && <SayButton text={q.say} accent={accent} label="Écouter la question" />}
                <p className="flex-1 text-[15px] font-semibold">{i + 1}. {q.q}</p>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {q.opts.map(({ v, i: oi }) => {
                  const st = p === undefined ? 'idle' : oi === q.a ? 'ok' : oi === p ? 'ko' : 'off'
                  return (
                    <button key={oi} type="button" disabled={p !== undefined} onClick={() => pick(i, oi)}
                      className={`flex min-h-[48px] items-center gap-2 rounded-xl border px-3 py-2 text-left font-semibold transition-colors ${
                        st === 'idle' ? 'border-line/10 hover:border-indigo-500/60 hover:bg-indigo-500/10'
                        : st === 'ok' ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : st === 'ko' ? 'border-rose-500/60 bg-rose-500/15 text-rose-700 dark:text-rose-300' : 'border-line/10 opacity-50'}`}>
                      {st === 'ok' && <Check size={16} className="shrink-0" />}{st === 'ko' && <X size={16} className="shrink-0" />}<span>{v}</span>
                    </button>
                  )
                })}
              </div>
              {p !== undefined && <p className="mt-2 text-sm text-muted">{q.why}</p>}
            </li>
          )
        })}
      </ol>
      {finished && (
        <div className={`mt-4 flex flex-wrap items-center gap-3 rounded-2xl p-3 ${passed ? 'bg-emerald-500/10' : 'bg-amber-500/10'}`}>
          <Mascot mood={passed ? 'cheer' : 'think'} className="h-14 w-12 shrink-0" title="Flo" />
          <p className="min-w-0 flex-1 text-sm"><b>{score} / {qs.length}</b> — {passed ? 'Bravo, ton oreille progresse !' : `Il faut ${Math.ceil(qs.length * PASS)} bonnes réponses pour valider. Réécoute les mots et retente.`}</p>
          <button type="button" onClick={() => { setPicked({}); setRound((r) => r + 1) }}
            className="chip min-h-[44px] w-full justify-center bg-line/5 !px-3 font-semibold hover:bg-line/10 sm:w-auto"><RotateCcw size={14} />Recommencer</button>
        </div>
      )}
    </div>
  )
}

/* ---------- À toi de parler ---------- */
function SpeakPractice({ lesson, accent }) {
  const { id: lang } = useLang()
  const { addXp } = useApp()
  const targets = useMemo(() => [...lesson.words.slice(0, 4).map((w) => w[0].replace(/\s*\(.*\)$/, '')), lesson.sentence], [lesson])
  const [sel, setSel] = useState(0)
  const [state, setState] = useState('idle') // idle | listening | result | error
  const [result, setResult] = useState(null)
  const [err, setErr] = useState('')
  const won = useRef(new Set())
  const target = targets[sel]
  const recog = canRecognize()

  useEffect(() => () => stopRecognizing(), [])
  useEffect(() => { setState('idle'); setResult(null); setErr('') }, [sel, lesson])

  const listen = async () => {
    if (state === 'listening') { stopRecognizing(); return }
    stopSpeaking(); setErr(''); setResult(null); setState('listening')
    try {
      const alts = await recognize({ accent })
      const r = matchScore(target, alts, lang)
      setResult(r); setState('result')
      if (r.score >= .8) {
        floRight(r.score === 1 ? 'Parfait, je t’ai bien compris ! 🎧' : 'Très bien, presque parfait !')
        if (!won.current.has(target)) { won.current.add(target); addXp(5) }
      } else floWrong('Écoute le modèle et réessaie, tu vas y arriver.')
    } catch (e) {
      if (e.code === 'aborted') { setState('idle'); return }
      setErr(e.message || 'La reconnaissance vocale a échoué.'); setState('error')
    }
  }

  return (
    <div>
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 pt-1">
        {targets.map((t, i) => (
          <button key={t} type="button" onClick={() => setSel(i)} aria-pressed={sel === i}
            className={`shrink-0 rounded-full border px-3.5 py-2 text-sm font-semibold transition-colors ${sel === i ? 'border-indigo-500 bg-indigo-500 text-white' : 'border-line/10 text-muted hover:text-fg'}`}>
            {i === targets.length - 1 ? 'Phrase' : t}{won.current.has(t) && ' ✓'}
          </button>
        ))}
      </div>
      <div className="mt-3 rounded-2xl border border-line/10 p-4">
        <div className="flex items-start gap-3">
          <SayButton text={target} accent={accent} label="Écouter le modèle" />
          <div className="min-w-0 flex-1">
            <p className="font-display text-xl font-extrabold leading-snug">{target}</p>
            {sel === targets.length - 1 && <p className="text-sm text-muted">{lesson.sentenceFr}</p>}
          </div>
        </div>
        {recog ? (
          <button type="button" onClick={listen}
            className={`mt-4 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl font-semibold text-white transition-colors ${state === 'listening' ? 'bg-rose-500' : 'bg-gradient-to-r from-indigo-500 to-cyan-500'}`}>
            {state === 'listening' ? <><span className="h-2.5 w-2.5 animate-pulse rounded-full bg-white" />Je t’écoute… (toucher pour arrêter)</> : <><Mic size={18} />Parler</>}
          </button>
        ) : (
          <p className="mt-4 rounded-xl bg-amber-500/10 p-3 text-sm">La reconnaissance vocale n’est pas disponible sur ce navigateur. Enregistre-toi ci-dessous et compare avec le modèle.</p>
        )}
        {state === 'result' && result && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} role="status"
            className={`mt-3 rounded-xl p-3 text-sm ${result.score >= .8 ? 'bg-emerald-500/10' : 'bg-amber-500/10'}`}>
            <p className="font-semibold">{result.score >= .8 ? '✓ Bien prononcé' : 'Presque…'} <span className="font-normal text-muted">({Math.round(result.score * 100)} % reconnu)</span></p>
            <p className="mt-1 text-muted">J’ai entendu : « {result.heard || '…'} »</p>
            {result.score < .8 && result.missing?.length > 0 && <p className="mt-1">À retravailler : <b>{result.missing.join(', ')}</b></p>}
          </motion.div>
        )}
        {state === 'error' && <p role="status" className="mt-3 rounded-xl bg-rose-500/10 p-3 text-sm text-rose-700 dark:text-rose-300">{err}</p>}
        <Recorder accent={accent} target={target} />
      </div>
      <p className="mt-2 text-xs text-muted">La reconnaissance vocale de ton appareil compare ce qu’elle entend au texte attendu : un bon indicateur, pas une note d’examen.</p>
    </div>
  )
}

/* ---------- S'enregistrer et se réécouter ---------- */
function Recorder({ accent, target }) {
  const rec = useRef(null)
  const [state, setState] = useState('idle') // idle | recording | ready
  const [url, setUrl] = useState(null)
  const [err, setErr] = useState('')
  useEffect(() => () => { rec.current?.cancel(); url && URL.revokeObjectURL(url) }, [url])
  useEffect(() => { setState('idle'); setUrl(null); setErr('') }, [target])
  if (!canRecord()) return null
  const toggle = async () => {
    setErr('')
    if (state === 'recording') {
      const u = await rec.current.stop()
      setUrl(u); setState(u ? 'ready' : 'idle')
      return
    }
    try {
      stopSpeaking(); stopRecognizing()
      rec.current = createRecorder()
      await rec.current.start()
      setState('recording')
    } catch { setErr('Micro inaccessible. Autorise-le dans les réglages du navigateur.') }
  }
  return (
    <div className="mt-3 border-t border-line/10 pt-3">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={toggle}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-sm font-semibold ${state === 'recording' ? 'border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-300' : 'border-line/10 hover:bg-line/5'}`}>
          {state === 'recording' ? <><Square size={14} />Arrêter</> : <><AudioLines size={16} />{state === 'ready' ? 'Recommencer l’enregistrement' : 'M’enregistrer'}</>}
        </button>
        {state === 'ready' && url && (
          <>
            <button type="button" onClick={() => new Audio(url).play().catch(() => {})} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-line/10 px-3.5 text-sm font-semibold hover:bg-line/5"><Play size={15} />Ma voix</button>
            <button type="button" onClick={() => speak(target, { accent, rate: .9 })} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-line/10 px-3.5 text-sm font-semibold hover:bg-line/5"><Volume2 size={15} />Le modèle</button>
          </>
        )}
      </div>
      {err && <p role="status" className="mt-2 text-sm text-rose-600 dark:text-rose-300">{err}</p>}
    </div>
  )
}

/* ---------- Une leçon ---------- */
function PronLesson({ lesson, accent, onBack }) {
  const { pronDone, completePron } = useApp()
  const done = pronDone.includes(lesson.id)
  const [slow, setSlow] = useState(false)
  const [step, setStep] = useState('listen')
  const top = useRef(null)
  useEffect(() => { top.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }) }, [lesson])
  useEffect(() => () => stopSpeaking(), [])

  return (
    <div ref={top} style={{ scrollMarginTop: 90 }} className="glass rounded-3xl p-4 sm:p-6">
      <button type="button" onClick={onBack} className="-ml-1 inline-flex min-h-[44px] items-center gap-1 rounded-xl px-2 text-sm font-semibold text-muted hover:text-fg"><ChevronLeft size={18} />Toutes les leçons</button>
      <div className="mt-1 flex items-center gap-3">
        <span className="flex h-14 min-w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500 px-2 font-mono text-lg font-bold text-white">{lesson.sound}</span>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Prononciation · {lesson.level}{done && ' · validée ✓'}</p>
          <h3 className="font-display text-xl font-extrabold leading-tight sm:text-2xl">{lesson.title}</h3>
        </div>
      </div>
      <p className="mt-4 text-[15px] leading-relaxed">{lesson.how}</p>
      <p className="mt-3 flex gap-2 rounded-2xl bg-amber-500/10 p-3 text-[15px] leading-relaxed"><AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-500" />{lesson.trap}</p>

      <div role="tablist" aria-label="Étapes de la leçon" className="mt-5 grid grid-cols-3 gap-1 rounded-2xl bg-line/5 p-1">
        {[['listen', 'Écouter', Headphones], ['quiz', 'Reconnaître', Lightbulb], ['speak', 'Parler', Mic]].map(([id, label, Icon]) => (
          <button key={id} role="tab" aria-selected={step === id} onClick={() => setStep(id)}
            className={`flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl text-sm font-semibold transition-colors ${step === id ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow' : 'text-muted hover:text-fg'}`}>
            <Icon size={16} className="shrink-0" />{label}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {step === 'listen' && (
          <>
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-sm text-muted">Touche un mot pour l’écouter, puis répète-le à voix haute.</p>
              <button type="button" onClick={() => setSlow((v) => !v)} aria-pressed={slow}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-sm font-semibold ${slow ? 'border-cyan-500 bg-cyan-500/15 text-cyan-600 dark:text-cyan-300' : 'border-line/10 text-muted'}`}><Snail size={15} />Ralenti</button>
            </div>
            <ul className="grid gap-2 sm:grid-cols-2">
              {lesson.words.map(([w, ipa, fr]) => (
                <li key={w}>
                  <button type="button" onClick={() => speak(w.replace(/\s*\(.*\)$/, ''), { accent, rate: slow ? .55 : .85 })}
                    className="flex w-full items-center gap-3 rounded-2xl bg-line/[0.04] p-3 text-left hover:bg-line/[0.08]">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-500 text-white"><Volume2 size={17} /></span>
                    <span className="min-w-0"><span className="block font-semibold">{w} <span className="font-mono text-sm font-medium text-cyan-600 dark:text-cyan-400">{ipa}</span></span><span className="block text-sm text-muted">{fr}</span></span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-start gap-3 rounded-2xl border border-line/10 p-3">
              <SayButton text={lesson.sentence} accent={accent} slow={slow} label="Écouter la phrase" />
              <div className="min-w-0"><p className="font-semibold">{lesson.sentence}</p><p className="text-sm text-muted">{lesson.sentenceFr}</p></div>
            </div>
            <Button className="mt-4 w-full sm:w-auto" onClick={() => setStep('quiz')}>Passer au test d’écoute</Button>
          </>
        )}
        {step === 'quiz' && <ListenQuiz lesson={lesson} accent={accent} done={done} onPassed={() => completePron(lesson.id)} />}
        {step === 'speak' && <SpeakPractice lesson={lesson} accent={accent} />}
      </div>
    </div>
  )
}

/* ---------- Section ---------- */
export default function Pronunciation({ app = false }) {
  const { pronDone } = useApp()
  const [open, setOpen] = useState(null)
  const { PRON_LESSONS, PRON_COUNT } = useContent()
  const L = useLang()
  const [accentChoice, setAccent] = useState('UK')
  const accent = L.accents.includes(accentChoice) ? accentChoice : L.pronAccent
  useEffect(() => { setOpen(null) }, [L.id])
  const doneHere = PRON_LESSONS.filter((l) => pronDone.includes(l.id)).length
  const lesson = PRON_LESSONS.find((l) => l.id === open)
  useEffect(() => {
    const f = (e) => setOpen(e.detail)
    window.addEventListener('lf:pron', f); return () => window.removeEventListener('lf:pron', f)
  }, [])

  return (
    <section id="prononciation" className="relative py-20 sm:py-28">
      <div className="wrap">
        {!app && (
          <SectionHead icon={Headphones} eyebrow="Prononciation" title={<>Les sons qui trahissent <span className="grad-text">un accent français</span></>}
            sub={`${PRON_COUNT} leçons courtes sur les sons difficiles ${L.of === 'd’anglais' ? 'de l’anglais' : 'de l’espagnol'} : écoute, test d’oreille, puis tu parles et Flo t’écoute grâce à la reconnaissance vocale.`} />
        )}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold"><span className="tabular-nums">{doneHere}</span> / {PRON_COUNT} leçons validées</p>
          {L.accents.length > 1 && <div className="flex gap-1 rounded-2xl bg-line/5 p-1" role="group" aria-label="Accent">
            {L.accents.map((a) => (
              <button key={a} type="button" onClick={() => setAccent(a)} aria-pressed={accent === a}
                className={`min-h-[40px] rounded-xl px-3 text-sm font-bold ${accent === a ? 'bg-indigo-500 text-white' : 'text-muted'}`}>{a}</button>
            ))}
          </div>}
        </div>
        {!speechSupported() && <p className="mb-4 rounded-xl bg-amber-500/10 p-3 text-sm">La synthèse vocale n’est pas disponible sur ce navigateur : les mots ne pourront pas être lus à voix haute.</p>}
        {lesson ? (
          <PronLesson key={lesson.id} lesson={lesson} accent={accent} onBack={() => setOpen(null)} />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PRON_LESSONS.map((l) => {
              const d = pronDone.includes(l.id)
              return (
                <button key={l.id} type="button" onClick={() => setOpen(l.id)}
                  className={`glass flex items-center gap-3 rounded-3xl p-4 text-left transition-colors hover:border-indigo-500/40 ${d ? 'ring-1 ring-emerald-500/40' : ''}`}>
                  <span className={`flex h-12 min-w-12 items-center justify-center rounded-2xl px-1.5 font-mono text-[15px] font-bold text-white ${d ? 'bg-emerald-500' : 'bg-gradient-to-br from-indigo-500 to-cyan-500'}`}>{d ? <Check size={20} /> : l.sound.split(' ')[0]}</span>
                  <span className="min-w-0 flex-1">
                    <span className="chip bg-line/10 !px-2 !py-0.5 text-[11px]">{l.level}</span>
                    <span className="mt-1 block font-display font-extrabold leading-tight">{l.title}</span>
                    <span className="block font-mono text-xs text-muted">{l.sound}</span>
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
