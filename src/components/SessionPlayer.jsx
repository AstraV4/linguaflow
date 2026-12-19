// Écran de séance du parcours LinguaFlow : une suite d'exercices courts, « Vérifier » puis « Continuer »,
// cœurs, erreurs reprises en fin de séance, bilan final. Design et textes propres à LinguaFlow.
import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Heart, Volume2, Snail, Mic, Check, Keyboard, LayoutGrid, Loader2, Trophy, Clock, Target, Zap, Star } from 'lucide-react'
import Mascot from './Mascot.jsx'
import { useApp } from '../lib/store.jsx'
import { LANGS } from '../lib/lang.js'
import { speak, stopSpeaking } from '../lib/speech.js'
import { recognize, canRecognize, matchScore } from '../lib/listen.js'
import { sameAnswer, tokens, norm, readHearts, writeHearts, MAX_HEARTS, HEART_MINUTES, MOCK_SECTIONS, mockVerdict } from '../lib/path.js'
import { celebrate } from '../lib/fx.js'
import { starsFor } from '../lib/avatar.js'
import { sfx } from '../lib/sfx.js'

// Bouton plein écran de la séance : sans effet de zoom au survol, pour rester parfaitement stable sous le doigt.
function SButton({ children, className = '', tone = 'primary', ...p }) {
  const tones = { primary: 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-[0_5px_0_rgba(49,46,129,.55)]', bad: 'bg-rose-500 text-white shadow-[0_5px_0_rgba(136,19,55,.55)]', ghost: 'border-2 border-line/15 text-fg shadow-[0_4px_0_rgba(0,0,0,.15)]' }
  return <button type="button" className={`inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl px-5 text-base font-extrabold uppercase tracking-wide transition-transform active:translate-y-[3px] active:shadow-none disabled:translate-y-0 disabled:opacity-40 disabled:shadow-none ${tones[tone]} ${className}`} {...p}>{children}</button>
}

// Compte à rebours de l'examen blanc : à zéro, la copie est rendue telle quelle.
function Countdown({ minutes, onEnd }) {
  const [left, setLeft] = useState(minutes * 60)
  const ended = useRef(false)
  useEffect(() => {
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(t)
  }, [])
  useEffect(() => { if (left === 0 && !ended.current) { ended.current = true; onEnd() } }, [left]) // eslint-disable-line react-hooks/exhaustive-deps
  return <span className={`flex shrink-0 items-center gap-1 rounded-xl px-2 py-1 text-sm font-bold tabular-nums ${left < 60 ? 'bg-rose-500/15 text-rose-500' : 'bg-line/5 text-muted'}`} aria-label="Temps restant" data-timer><Clock size={14} />{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>
}

const PRAISE = ['Bien joué !', 'Parfait !', 'Excellent !', 'Bravo !', 'Super !', 'Exactement !']
const pick = (a) => a[Math.floor(Math.random() * a.length)]

/* ---------- Bouton audio ---------- */
function Say({ text, big = false, slow = false, accent }) {
  const [on, setOn] = useState(false)
  return (
    <button type="button" onClick={() => speak(text, { accent, rate: slow ? 0.6 : 1, onStart: () => setOn(true), onEnd: () => setOn(false) })}
      aria-label={slow ? 'Écouter lentement' : 'Écouter'}
      className={`flex shrink-0 items-center justify-center rounded-2xl text-white shadow-lg transition-transform active:scale-95 ${big ? 'h-20 w-20' : 'h-12 w-12'} ${slow ? 'bg-cyan-500' : 'bg-indigo-500'} ${on ? 'ring-4 ring-indigo-300/50' : ''}`}>
      {slow ? <Snail size={big ? 30 : 20} /> : <Volume2 size={big ? 34 : 22} />}
    </button>
  )
}

/* ---------- Banque de mots ---------- */
function WordBank({ bank, value, onChange, disabled }) {
  // value : indices des mots choisis, dans l'ordre.
  const add = (i) => !disabled && onChange([...value, i])
  const remove = (k) => !disabled && onChange(value.filter((_, j) => j !== k))
  return (
    <div>
      <div className="flex min-h-[112px] flex-wrap content-start gap-2 border-b-2 border-line/15 pb-3" aria-label="Ta réponse">
        {value.map((i, k) => (
          <motion.button layout="position" key={`${i}`} type="button" onClick={() => remove(k)} disabled={disabled}
            className="min-h-[44px] rounded-xl border border-line/15 bg-bg px-3 py-2 text-[16px] font-semibold shadow-[0_2px_0_rgba(0,0,0,.15)]">{bank[i]}</motion.button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-2" aria-label="Mots disponibles">
        {bank.map((w, i) => {
          const used = value.includes(i)
          return (
            <button key={i} type="button" onClick={() => !used && add(i)} disabled={disabled || used} aria-hidden={used}
              className={`min-h-[44px] rounded-xl border px-3 py-2 text-[16px] font-semibold ${used ? 'border-line/10 bg-line/10 text-transparent' : 'border-line/15 bg-bg shadow-[0_2px_0_rgba(0,0,0,.15)] hover:border-indigo-400'}`}>{w}</button>
          )
        })}
      </div>
    </div>
  )
}

/* ---------- Paires ---------- */
function Match({ ex, onDone, onMiss, accent }) {
  const left = useMemo(() => [...ex.pairs].sort(() => Math.random() - 0.5), [ex])
  const right = useMemo(() => [...ex.pairs].sort(() => Math.random() - 0.5), [ex])
  const [sel, setSel] = useState(null) // ['L', en] ou ['R', fr]
  const [ok, setOk] = useState([])
  const [bad, setBad] = useState(null)
  const choose = (side, val) => {
    if (ok.includes(side === 'L' ? val : ex.pairs.find((p) => p[1] === val)[0])) return
    if (side === 'L') speak(val, { accent })
    if (!sel || sel[0] === side) { setSel([side, val]); return }
    const en = side === 'L' ? val : sel[1]
    const fr = side === 'R' ? val : sel[1]
    if (ex.pairs.some((p) => p[0] === en && p[1] === fr)) {
      const next = [...ok, en]; setOk(next); setSel(null)
      if (next.length < ex.pairs.length) sfx('match')
      if (next.length === ex.pairs.length) setTimeout(onDone, 350)
    } else {
      setBad([en, fr]); setSel(null); onMiss?.(); sfx('wrong')
      setTimeout(() => setBad(null), 600)
    }
  }
  const cls = (side, val) => {
    const en = side === 'L' ? val : ex.pairs.find((p) => p[1] === val)[0]
    if (ok.includes(en)) return 'border-line/10 bg-line/5 text-muted/50'
    if (bad && (bad[0] === val || bad[1] === val)) return 'border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-300'
    if (sel && sel[0] === side && sel[1] === val) return 'border-indigo-400 bg-indigo-500/15'
    return 'border-line/15 bg-bg hover:border-indigo-400'
  }
  return (
    <div>
      <p className="font-display text-2xl font-extrabold">Associe les paires</p>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="grid gap-3">{left.map(([en]) => <button key={en} type="button" onClick={() => choose('L', en)} className={`min-h-[54px] rounded-2xl border-2 px-3 font-semibold shadow-[0_2px_0_rgba(0,0,0,.12)] ${cls('L', en)}`}>{en}</button>)}</div>
        <div className="grid gap-3">{right.map(([, fr]) => <button key={fr} type="button" onClick={() => choose('R', fr)} className={`min-h-[54px] rounded-2xl border-2 px-3 font-semibold shadow-[0_2px_0_rgba(0,0,0,.12)] ${cls('R', fr)}`}>{fr}</button>)}</div>
      </div>
    </div>
  )
}

/* ---------- Un exercice ---------- */
function Exercise({ ex, answer, setAnswer, locked, accent, onMatchDone, target }) {
  const sentenceBox = (children) => <div className="flex items-start gap-3">{children}</div>
  if (ex.type === 'match') return <Match ex={ex} onDone={onMatchDone} accent={accent} />
  if (ex.type === 'choice') {
    return (
      <div>
        {sentenceBox(<>{ex.say && <Say text={ex.say} accent={accent} />}<p className="font-display text-2xl font-extrabold leading-snug">{ex.prompt}</p></>)}
        <div className="mt-6 grid gap-3" role="radiogroup">
          {ex.options.map((o) => (
            <button key={o} type="button" role="radio" aria-checked={answer === o} disabled={locked} onClick={() => setAnswer(o)}
              className={`min-h-[56px] rounded-2xl border-2 px-4 py-3 text-left text-[17px] font-semibold shadow-[0_2px_0_rgba(0,0,0,.12)] ${answer === o ? 'border-indigo-400 bg-indigo-500/15' : 'border-line/15 bg-bg hover:border-indigo-400/60'}`}>{o}</button>
          ))}
        </div>
      </div>
    )
  }
  if (ex.type === 'read') {
    return (
      <div>
        <p className="font-display text-xl font-extrabold">Lis le texte, puis réponds</p>
        <div className="mt-3 max-h-[34vh] overflow-y-auto rounded-2xl border border-line/15 bg-line/[0.03] p-4 text-[16px] leading-relaxed" data-passage>
          <p className="mb-1 text-xs font-bold uppercase tracking-wide text-muted">{ex.title}</p>{ex.passage}
        </div>
        <p className="mt-4 text-lg font-bold">{ex.prompt}</p>
        <div className="mt-3 grid gap-2" role="radiogroup">
          {ex.options.map((o) => (
            <button key={o} type="button" role="radio" aria-checked={answer === o} disabled={locked} onClick={() => setAnswer(o)}
              className={`min-h-[52px] rounded-2xl border-2 px-4 py-2.5 text-left text-[16px] font-semibold ${answer === o ? 'border-indigo-400 bg-indigo-500/15' : 'border-line/15 bg-bg hover:border-indigo-400/60'}`}>{o}</button>
          ))}
        </div>
      </div>
    )
  }
  if (ex.type === 'blank') {
    return (
      <div>
        <p className="font-display text-2xl font-extrabold">Complète la phrase</p>
        <p className="mt-4 text-xl font-semibold leading-relaxed">{ex.prompt.split('___').map((p, i, a) => <span key={i}>{p}{i < a.length - 1 && <span className={`mx-1 inline-block min-w-[4ch] border-b-2 px-1 text-center ${answer ? 'border-indigo-400 text-indigo-600 dark:text-indigo-300' : 'border-line/30'}`}>{answer || '\u00a0'}</span>}</span>)}</p>
        <p className="mt-1 text-sm text-muted">{ex.translation}</p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          {ex.options.map((o) => (
            <button key={o} type="button" disabled={locked} onClick={() => setAnswer(o)}
              className={`min-h-[52px] rounded-2xl border-2 px-3 text-[17px] font-semibold shadow-[0_2px_0_rgba(0,0,0,.12)] ${answer === o ? 'border-indigo-400 bg-indigo-500/15' : 'border-line/15 bg-bg hover:border-indigo-400/60'}`}>{o}</button>
          ))}
        </div>
      </div>
    )
  }
  if (ex.type === 'build') {
    return (
      <div>
        <p className="font-display text-2xl font-extrabold">{ex.lang === 'fr' ? 'Traduis en français' : `Traduis en ${LANGS[target].label.toLowerCase()}`}</p>
        <div className="mt-4 flex items-center gap-3">
          <Mascot mood="listen" className="h-20 w-16 shrink-0" title="Flo" />
          <div className="relative flex flex-1 items-center gap-2 rounded-2xl border border-line/15 px-4 py-3 text-[17px] font-semibold">
            {ex.say && <button type="button" onClick={() => speak(ex.say, { accent })} aria-label="Écouter" className="text-indigo-500"><Volume2 size={20} /></button>}
            {ex.prompt}
          </div>
        </div>
        <div className="mt-5"><WordBank bank={ex.bank} value={Array.isArray(answer) ? answer : []} onChange={setAnswer} disabled={locked} /></div>
      </div>
    )
  }
  if (ex.type === 'listen') return <Listen ex={ex} answer={answer} setAnswer={setAnswer} locked={locked} accent={accent} target={target} />
  if (ex.type === 'speak') return <Speak ex={ex} answer={answer} setAnswer={setAnswer} locked={locked} accent={accent} target={target} />
  return null
}

function Listen({ ex, answer, setAnswer, locked, accent, target }) {
  const [typed, setTyped] = useState(!!ex.typed)
  useEffect(() => { const t = setTimeout(() => speak(ex.say, { accent }), 350); return () => { clearTimeout(t); stopSpeaking() } }, [ex, accent])
  return (
    <div>
      <p className="font-display text-2xl font-extrabold">Écris ce que tu entends</p>
      <div className="mt-5 flex items-center justify-center gap-4"><Say text={ex.say} big accent={accent} /><Say text={ex.say} slow accent={accent} /></div>
      <div className="mt-6">
        {typed ? (
          <textarea value={typeof answer === 'string' ? answer : ''} onChange={(e) => setAnswer(e.target.value)} disabled={locked} rows={3} autoCapitalize="sentences" spellCheck={false}
            aria-label={`Écris la phrase en ${LANGS[target].label.toLowerCase()}`} placeholder={`Écris en ${LANGS[target].label.toLowerCase()}…`} className="w-full resize-none rounded-2xl border-2 border-line/15 bg-line/[0.03] p-4 text-[17px] outline-none focus:border-indigo-400" />
        ) : <WordBank bank={ex.bank} value={Array.isArray(answer) ? answer : []} onChange={setAnswer} disabled={locked} />}
      </div>
      {!locked && (
        <button type="button" onClick={() => { setTyped((t) => !t); setAnswer(null) }} className="mt-3 inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-indigo-600 dark:text-indigo-300">
          {typed ? <><LayoutGrid size={16} />Utiliser les mots</> : <><Keyboard size={16} />Utiliser le clavier</>}
        </button>
      )}
    </div>
  )
}

function Speak({ ex, answer, setAnswer, locked, accent, target }) {
  const [state, setState] = useState('idle') // idle | listening | heard | error
  const [heard, setHeard] = useState('')
  const go = async () => {
    setState('listening')
    try {
      const alts = await recognize({ accent })
      const { score, heard: h } = matchScore(ex.answer, alts, target)
      setHeard(h); setState('heard'); setAnswer({ score, heard: h })
    } catch (e) { setState('error'); setHeard(e.message || 'Je n’ai rien entendu.') }
  }
  return (
    <div>
      <p className="font-display text-2xl font-extrabold">Lis cette phrase à voix haute</p>
      <div className="mt-4 flex items-center gap-3"><Say text={ex.say} accent={accent} /><p className="text-xl font-semibold">{ex.say}</p></div>
      <p className="mt-1 text-sm text-muted">{ex.translation}</p>
      <div className="mt-8 flex flex-col items-center gap-3">
        <button type="button" onClick={go} disabled={locked || state === 'listening'}
          className={`flex h-24 w-24 items-center justify-center rounded-full text-white shadow-xl ${state === 'listening' ? 'animate-pulse bg-rose-500' : 'bg-gradient-to-br from-indigo-500 to-cyan-500'}`} aria-label="Parler">
          {state === 'listening' ? <Loader2 size={34} className="animate-spin" /> : <Mic size={36} />}
        </button>
        <p className="min-h-[24px] text-center text-sm text-muted">{state === 'listening' ? 'Je t’écoute…' : state === 'heard' ? `J’ai entendu : « ${heard} »` : state === 'error' ? heard : 'Touche le micro, puis parle.'}</p>
      </div>
    </div>
  )
}

const ready = (ex, a) => {
  if (ex.type === 'match') return false
  if (ex.type === 'speak') return !!a
  if (Array.isArray(a)) return a.length > 0
  return typeof a === 'string' && a.trim().length > 0
}
function check(ex, a, target) {
  if (ex.type === 'choice' || ex.type === 'blank' || ex.type === 'read') return a === ex.answer
  if (ex.type === 'speak') return a?.score >= 0.8
  const text = Array.isArray(a) ? a.map((i) => ex.bank[i]).join(' ') : String(a || '')
  return sameAnswer(text, ex.answer, ex.lang === 'fr' ? 'fr' : target)
}

/* ---------- Le lecteur de séance ---------- */
/**
 * exercises : liste d'exercices ; mode : 'lesson' | 'exam' | 'practice'.
 * onFinish({ correct, total, mistakes, ms, passed }) est appelé à la fin (avant le bilan).
 */
export default function SessionPlayer({ title, exercises, mode = 'lesson', passMark = 0, minutes = 0, onFinish, onClose }) {
  // « Examen » et « examen blanc » : pas de cœurs, pas de reprise des erreurs, score au premier essai.
  const examLike = mode === 'exam' || mode === 'mock'
  const { addXp, addStars, bumpQuest } = useApp()
  // Série de bonnes réponses dans la séance (quête « combo »).
  const combo = useRef(0)
  const [queue, setQueue] = useState(() => exercises)
  const [i, setI] = useState(0)
  const [answerState, setAnswerState] = useState({ i: 0, v: null })
  // La réponse appartient à l'exercice affiché : jamais de reste de l'exercice précédent.
  const answer = answerState.i === i ? answerState.v : null
  const setAnswer = (v) => setAnswerState({ i, v })
  const [result, setResult] = useState(null) // null | { ok, ex }
  const [firstTry, setFirstTry] = useState(() => new Set())
  const [missed, setMissed] = useState(() => new Set())
  const [hearts, setHearts] = useState(() => readHearts())
  const [end, setEnd] = useState(null)
  const t0 = useRef(Date.now())
  const { lang } = useApp()
  const accent = lang === 'es' ? 'ES' : 'US'
  const useHearts = mode === 'lesson'
  const total = exercises.length
  const ex = queue[i]
  // Repère pour les tests automatisés (les réponses sont déjà dans le code du site).
  if (typeof window !== 'undefined') window.__lfEx = ex
  const progress = (firstTry.size + (examLike ? missed.size : 0)) / total

  // Plein écran : la page derrière ne doit plus défiler (ni le document, ni le corps).
  useEffect(() => {
    const els = [document.documentElement, document.body]
    const prev = els.map((e) => e.style.overflow)
    els.forEach((e) => { e.style.overflow = 'hidden' })
    return () => { els.forEach((e, k) => { e.style.overflow = prev[k] }); stopSpeaking() }
  }, [])
  useEffect(() => { setResult(null) }, [i])

  const finish = (correctSet, missSet) => {
    const ms = Date.now() - t0.current
    const correct = correctSet.size
    const passed = mode !== 'exam' || correct >= passMark
    const xp = mode === 'mock' ? 20 + Math.round(correct / total * 30) : mode === 'exam' ? (passed ? 50 : 10) : mode === 'practice' ? 10 : 15 + (missSet.size === 0 ? 5 : 0)
    addXp(xp)
    if (passed && (mode !== 'exam' || correct === total)) celebrate()
    const r = { correct, total, mistakes: missSet.size, ms, passed, xp }
    if (mode === 'mock') {
      r.score = Math.round((correct / total) * 100)
      r.sections = Object.fromEntries(Object.keys(MOCK_SECTIONS).map((k) => {
        const items = exercises.filter((e) => e.section === k)
        return [k, { ok: items.filter((e) => correctSet.has(e.key)).length, total: items.length }]
      }).filter(([, v]) => v.total))
    }
    r.stars = starsFor(mode, r)
    if (r.stars) addStars(r.stars)
    sfx(passed ? 'done' : 'wrong')
    if (mode === 'lesson') { bumpQuest('sessions'); if (r.mistakes === 0) bumpQuest('perfect') }
    setEnd(r)
    onFinish?.(r)
    window.dispatchEvent(new Event('lf:session-done'))
  }
  const doCheck = () => {
    if (!ex || !ready(ex, answer) || result) return
    const ok = check(ex, answer, lang)
    setResult({ ok, praise: pick(PRAISE) })
    sfx(ok ? 'right' : 'wrong')
    if (ok) {
      combo.current += 1
      bumpQuest('combo', combo.current)
      if (ex.type === 'listen') bumpQuest('listen')
      if (ex.type === 'speak') bumpQuest('speak')
      // On relit la phrase dans la langue apprise (jamais la traduction française).
      const said = ex.type === 'build' && ex.lang === 'fr' ? ex.say : ex.type === 'choice' && !ex.sayAnswer ? ex.say : ex.full || ex.answer
      if (said) speak(said, { accent })
      if (!missed.has(ex.key)) setFirstTry((s) => new Set(s).add(ex.key))
    } else {
      combo.current = 0
      setMissed((s) => new Set(s).add(ex.key))
      if (useHearts) setHearts(writeHearts(readHearts().n - 1))
      // Les erreurs reviennent à la fin de la séance (pas en examen).
      if (!examLike) setQueue((q) => [...q, ex])
    }
  }
  const next = () => {
    if (useHearts && readHearts().n <= 0) { setEnd({ outOfHearts: true }); return }
    if (i + 1 >= queue.length) {
      const correct = new Set(firstTry)
      // En séance, un exercice réussi après une erreur compte aussi comme terminé.
      if (!examLike) queue.forEach((q) => correct.add(q.key))
      finish(examLike ? firstTry : correct, missed)
      return
    }
    setI(i + 1)
  }
  const matchDone = () => { sfx('right'); combo.current += 1; bumpQuest('combo', combo.current); setFirstTry((s) => new Set(s).add(ex.key)); setResult({ ok: true, praise: pick(PRAISE) }) }

  // Entrée : vérifier puis continuer.
  useEffect(() => {
    const k = (e) => { if (e.key !== 'Enter' || e.target.tagName === 'TEXTAREA' && !e.ctrlKey) return; e.preventDefault(); result ? next() : doCheck() }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  })

  const shown = (e) => (e.type === 'choice' && !e.sayAnswer ? e.answer : e.answer)
  return (
    <motion.div className="fixed inset-0 z-[90] flex flex-col bg-bg text-fg" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} role="dialog" aria-modal="true" aria-label={title} data-session>
      {/* Barre du haut */}
      <div className="pt-safe mx-auto flex w-full max-w-2xl items-center gap-3 px-4 py-3">
        <button type="button" onClick={onClose} aria-label="Quitter la séance" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-line/5 hover:text-fg"><X size={24} /></button>
        <div className="h-4 flex-1 overflow-hidden rounded-full bg-line/10" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
          <motion.div className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-cyan-500 to-emerald-500" animate={{ width: `${Math.max(4, progress * 100)}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
        </div>
        {useHearts && <span className="flex shrink-0 items-center gap-1 font-display text-lg font-extrabold text-rose-500" aria-label={`${hearts.n} cœurs`}><Heart size={22} fill="currentColor" />{hearts.n}</span>}
        {examLike && <span className="shrink-0 text-sm font-semibold tabular-nums text-muted">{Math.min(i + 1, total)}/{total}</span>}
        {minutes > 0 && !end && <Countdown minutes={minutes} onEnd={() => finish(firstTry, missed)} />}
      </div>

      {/* Exercice */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-2xl px-5 pb-8 pt-4">
          {!end && ex && (
            <motion.div key={`${ex.key}-${i}`} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.22 }}>
              {missed.has(ex.key) && mode !== 'exam' && <p className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wide text-amber-600 dark:text-amber-300">Erreur précédente</p>}
              <Exercise ex={ex} answer={answer} setAnswer={setAnswer} locked={!!result} accent={accent} onMatchDone={matchDone} target={lang} />
            </motion.div>
          )}
          {end && <EndScreen end={end} mode={mode} passMark={passMark} total={total} onClose={onClose} />}
        </div>
      </div>

      {/* Barre du bas : Vérifier / résultat + Continuer */}
      {!end && ex && (
        <div className={`pb-safe border-t ${result ? (result.ok ? 'border-emerald-500/30 bg-emerald-500/10' : 'border-rose-500/30 bg-rose-500/10') : 'border-line/10'}`}>
          <div className="mx-auto flex w-full max-w-2xl flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
            <AnimatePresence mode="wait">
              {result && (
                <motion.div key="fb" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} className="pointer-events-none min-w-0 flex-1" role="status">
                  {result.ok ? (
                    <p className="flex items-center gap-2 font-display text-xl font-extrabold text-emerald-600 dark:text-emerald-400"><Check size={24} />{result.praise}</p>
                  ) : (
                    <div>
                      <p className="font-display text-lg font-extrabold text-rose-600 dark:text-rose-400">{ex.type === 'speak' ? 'Pas tout à fait…' : 'Bonne réponse :'}</p>
                      <p className="text-[16px] font-semibold">{ex.type === 'speak' ? `Réessaie plus tard : « ${ex.answer} »` : ex.type === 'match' ? '' : shown(ex)}</p>
                      {ex.translation && ex.type !== 'speak' && <p className="text-sm text-muted">{ex.translation}</p>}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
            {!result && ex.type === 'speak' && (
              <button type="button" onClick={() => { setFirstTry((s) => new Set(s).add(ex.key)); setResult({ ok: true, praise: 'Pas de souci, on le fera plus tard.' }) }}
                className="min-h-[48px] rounded-2xl px-4 text-sm font-bold uppercase tracking-wide text-muted hover:text-fg sm:mr-auto">Je ne peux pas parler maintenant</button>
            )}
            {!result && ex.type === 'match' ? null : (
              <SButton onClick={result ? next : doCheck} disabled={!result && !ready(ex, answer)} data-check tone={result && !result.ok ? 'bad' : 'primary'} className="w-full sm:ml-auto sm:w-52">
                {result ? 'Continuer' : 'Vérifier'}
              </SButton>
            )}
          </div>
        </div>
      )}
    </motion.div>
  )
}

function EndScreen({ end, mode, passMark, total, onClose }) {
  if (end.outOfHearts) {
    const h = readHearts()
    const mins = h.next ? Math.max(1, Math.ceil((h.next - Date.now()) / 60000)) : HEART_MINUTES
    return (
      <div className="flex flex-col items-center pt-6 text-center">
        <Mascot mood="think" className="h-40 w-36" title="Flo" />
        <p className="mt-2 font-display text-3xl font-extrabold">Plus de cœurs</p>
        <p className="mt-2 max-w-sm text-muted">Un cœur revient dans {mins} min (un toutes les {HEART_MINUTES} minutes). Tu peux aussi faire une séance d’entraînement pour en regagner un tout de suite.</p>
        <SButton onClick={() => onClose('practice')} className="mt-6 w-full max-w-xs"><Heart size={17} />S’entraîner (+1 cœur)</SButton>
        <button type="button" onClick={() => onClose()} className="mt-3 min-h-[48px] font-semibold text-muted hover:text-fg">Plus tard</button>
      </div>
    )
  }
  const acc = Math.round((end.correct / total) * 100)
  const time = `${Math.floor(end.ms / 60000)}:${String(Math.floor((end.ms % 60000) / 1000)).padStart(2, '0')}`
  const title = mode === 'mock' ? `Examen blanc : ${end.score}/100` : mode === 'exam' ? (end.passed ? 'Examen réussi !' : 'Pas encore…') : mode === 'practice' ? 'Entraînement terminé !' : end.mistakes === 0 ? 'Séance parfaite !' : 'Séance terminée !'
  return (
    <div className="flex flex-col items-center pt-4 text-center" data-session-end>
      <Mascot mood={end.passed ? 'cheer' : 'think'} className="h-40 w-36" title="Flo" />
      <p className="mt-2 font-display text-3xl font-extrabold">{title}</p>
      {mode === 'mock' && (
        <div className="mt-4 w-full max-w-sm text-left" data-mock-result>
          <p className="text-center font-semibold text-indigo-600 dark:text-indigo-300">{mockVerdict(end.score)}</p>
          {Object.entries(end.sections || {}).map(([k, v]) => (
            <div key={k} className="mt-3">
              <div className="flex justify-between text-sm"><span>{MOCK_SECTIONS[k]}</span><span className="font-semibold tabular-nums">{v.ok}/{v.total}</span></div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-line/10"><div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500" style={{ width: `${(v.ok / v.total) * 100}%` }} /></div>
            </div>
          ))}
        </div>
      )}
      {mode === 'exam' && <p className="mt-1 text-muted">{end.passed ? 'Le niveau suivant est débloqué.' : `Il faut ${passMark} bonnes réponses sur ${total}. Révise les unités et retente quand tu veux.`}</p>}
      {mode === 'practice' && <p className="mt-1 text-muted">+1 cœur regagné.</p>}
      <div className="mt-6 grid w-full max-w-sm grid-cols-2 gap-3 sm:grid-cols-4">
        {[[Zap, 'XP', `+${end.xp}`, 'text-amber-500'], [Star, 'Étoiles', `+${end.stars || 0}`, 'text-yellow-500'], [Target, mode === 'exam' || mode === 'mock' ? 'Score' : 'Précision', mode === 'exam' || mode === 'mock' ? `${end.correct}/${total}` : `${acc} %`, 'text-emerald-500'], [Clock, 'Temps', time, 'text-cyan-500']].map(([I, l, v, c]) => (
          <div key={l} className="rounded-2xl border border-line/15 p-3"><I size={18} className={`mx-auto ${c}`} /><p className="mt-1 font-display text-xl font-extrabold tabular-nums">{v}</p><p className="text-xs text-muted">{l}</p></div>
        ))}
      </div>
      <SButton onClick={() => onClose()} className="mt-8 w-full max-w-sm" data-continue>{end.passed || mode !== 'exam' ? <><Trophy size={18} />Continuer</> : 'Retour au parcours'}</SButton>
    </div>
  )
}
