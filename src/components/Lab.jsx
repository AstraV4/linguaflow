import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence, useAnimationControls } from 'framer-motion'
import { Brain, Layers, ListChecks, Mic2, Volume2, RotateCcw, Check, X, Flame, ArrowRight, Snail, Lightbulb, Trophy, FlaskConical, Repeat, Sparkles, AudioLines } from 'lucide-react'
import { Bot } from 'lucide-react'
import Coach from './Coach.jsx'
import Review from './Review.jsx'
import { keys as reviewKeys, reviewStats } from '../lib/review.js'
import { floRight, floWrong } from '../lib/flo.js'
import { useContent, useLang } from '../lib/useContent.js'
import { accentLabel } from '../lib/lang.js'
import { SectionHead, Button, LiquidBar, spring, shake } from './ui.jsx'
import { IpaHelp } from './Ipa.jsx'
import { useApp } from '../lib/store.jsx'
import { speak, stopSpeaking, speechSupported } from '../lib/speech.js'
import { track } from '../lib/analytics.js'
import { burst, celebrate } from '../lib/fx.js'

const shuffle = (a) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]] } return r }
const QUIZ_SIZE = 8

const MODES = [
  { id: 'cards', label: 'Flashcards 3D', short: 'Cartes', icon: Layers },
  { id: 'quiz', label: 'Quiz express', short: 'Quiz', icon: ListChecks },
  { id: 'voice', label: 'Prononciation', short: 'Audio', icon: Mic2 },
  { id: 'chat', label: 'Coach IA', short: 'IA', icon: Bot },
  { id: 'review', label: 'Révision', short: 'Révision', icon: Brain },
]

function SpeakBtn({ text, accent, rate = 1, size = 'h-11 w-11', label, className = '' }) {
  const [on, setOn] = useState(false)
  return (
    <motion.button whileTap={{ scale: .88 }} whileHover={{ scale: 1.06 }} aria-label={label || `Écouter « ${text} »`}
      onClick={(e) => { e.stopPropagation(); speak(text, { accent, rate, onStart: () => setOn(true), onEnd: () => setOn(false) }) }}
      className={`relative flex shrink-0 items-center justify-center rounded-full bg-indigo-500 text-white shadow-[0_8px_24px_-8px_rgba(99,102,241,.9)] ${size} ${className}`}>
      {on && <motion.span className="absolute inset-0 rounded-full border-2 border-indigo-400" initial={{ scale: 1, opacity: .8 }} animate={{ scale: 1.7, opacity: 0 }} transition={{ duration: 1, repeat: Infinity }} />}
      <Volume2 size={18} />
    </motion.button>
  )
}

/* ---------------- Flashcards ---------------- */
function Flashcards({ level, accent }) {
  const { FLASHCARDS } = useContent()
  const { id: lang } = useLang()
  const { addXp, addLearned, addMistake } = useApp()
  const [queue, setQueue] = useState(() => shuffle(FLASHCARDS[level].map((_, i) => i)))
  const [flipped, setFlipped] = useState(false)
  const [known, setKnown] = useState(0)
  const [dir, setDir] = useState(1)
  const doneRef = useRef(null)
  const cards = FLASHCARDS[level]
  
  const current = queue[0] != null ? cards[queue[0]] : null
  const answer = (ok) => {
    setDir(ok ? 1 : -1); setFlipped(false)
    if (ok) { setKnown((k) => k + 1); addXp(5); addLearned(); floRight() }
    else if (current) { addMistake(reviewKeys.card(level, current.en, lang)); floWrong('Pas de souci, je te la remontre demain.') }
    setQueue((q) => (ok ? q.slice(1) : [...q.slice(1), q[0]]))
  }
  useEffect(() => { if (queue.length === 0 && known > 0) celebrate() }, [queue.length])

  useEffect(() => {
    const k = (e) => {
      if (!current || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return
      const lab = document.getElementById('labo'); const r = lab?.getBoundingClientRect()
      if (!r || r.top > innerHeight / 2 || r.bottom < innerHeight / 2) return
      if (e.key === ' ' && document.activeElement === document.body) { e.preventDefault(); setFlipped((f) => !f) }
    }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [current])

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
      <div>
        <div className="mb-4 flex items-center justify-between text-sm text-muted">
          <span>{known} / {cards.length} mots maîtrisés</span>
          <span className="inline-flex items-center gap-1.5"><Repeat size={14} />« À revoir » remet la carte en fin de pile</span>
        </div>
        <LiquidBar value={(known / cards.length) * 100} />

        <div className="persp relative mt-6 h-[400px] sm:h-[370px]">
          {/* pile derrière */}
          {queue.slice(1, 3).map((qi, i) => (
            <motion.div key={`ghost-${qi}`} className="glass absolute inset-0 rounded-3xl" initial={false}
              animate={{ y: (i + 1) * 12, scale: 1 - (i + 1) * .04, opacity: .6 - i * .25 }} transition={spring} />
          ))}
          <AnimatePresence custom={dir} initial={false}>
            {current ? (
              <motion.div key={`${level}-${queue[0]}-${queue.length}`} custom={dir} className="absolute inset-0"
                initial={{ opacity: 0, y: 30, scale: .95 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={(d) => ({ opacity: 0, x: (d || 0) * 260, rotate: (d || 0) * 12, transition: { duration: .35 } })} transition={spring}>
                <motion.button type="button" onClick={() => setFlipped((f) => !f)} aria-label={flipped ? 'Retourner vers le mot' : 'Retourner pour voir la traduction'}
                  className="preserve relative h-full w-full text-left" animate={{ rotateY: flipped ? 180 : 0 }} transition={{ type: 'spring', stiffness: 120, damping: 16 }}>
                  {/* Recto */}
                  <div className="backface glass absolute inset-0 flex flex-col overflow-hidden rounded-3xl p-6 sm:p-8">
                    <div aria-hidden className="absolute -left-20 -top-20 h-60 w-60 rounded-full bg-indigo-500/25 blur-3xl" />
                    <div className="relative flex items-center justify-between">
                      <span className="chip bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">{level} · {current.pos}</span>
                      <SpeakBtn text={current.en} accent={accent} />
                    </div>
                    <div className="relative my-auto text-center">
                      <p className="font-display text-5xl font-extrabold sm:text-6xl">{current.en}</p>
                      <p className="mt-4 text-[11px] font-semibold uppercase tracking-wider text-muted">Prononciation</p>
                      <p className="mt-1 font-mono text-lg text-cyan-600 dark:text-cyan-400">{current.ipa}</p>
                    </div>
                    <p className="relative text-center text-sm text-muted">Touchez la carte pour la retourner</p>
                  </div>
                  {/* Verso */}
                  <div className="backface glass absolute inset-0 flex flex-col overflow-y-auto overscroll-contain rounded-3xl p-5 sm:p-7" style={{ transform: 'rotateY(180deg)' }}>
                    <div aria-hidden className="absolute -bottom-20 -right-20 h-60 w-60 rounded-full bg-cyan-500/25 blur-3xl" />
                    <p className="relative text-xs font-semibold text-muted">Traduction</p>
                    <p className="relative font-display text-3xl font-extrabold sm:text-4xl">{current.fr}</p>
                    <div className="relative mt-5 rounded-2xl border border-line/10 bg-bg/40 p-4">
                      <div className="flex items-start gap-3">
                        <SpeakBtn text={current.ex} accent={accent} size="h-10 w-10" label="Écouter l’exemple" />
                        <div><p className="font-medium">{current.ex}</p><p className="mt-1 text-sm text-muted">{current.exFr}</p></div>
                      </div>
                    </div>
                    <p className="relative mt-auto flex items-start gap-2 pt-4 text-sm"><Lightbulb size={16} className="mt-0.5 shrink-0 text-amber-400" />{current.tip}</p>
                  </div>
                </motion.button>
              </motion.div>
            ) : (
              <motion.div key="done" ref={doneRef} initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} className="glass absolute inset-0 flex flex-col items-center justify-center rounded-3xl p-8 text-center">
                <motion.div initial={{ rotate: -20, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 10 }}
                  className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500 text-white"><Trophy size={30} /></motion.div>
                <p className="mt-4 font-display text-2xl font-extrabold">Paquet {level} terminé !</p>
                <p className="mt-1 text-muted">+{known * 5} XP. Revoyez-le demain : c’est là que la mémoire se consolide.</p>
                <Button className="mt-5" onClick={() => { setQueue(shuffle(cards.map((_, i) => i))); setKnown(0) }}><RotateCcw size={16} />Recommencer</Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {current && (
          <div className="mt-3 flex justify-center"><IpaHelp ipa={current.ipa} word={current.en} accent={accent} /></div>
        )}
        {current && (
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Button variant="ghost" onClick={() => answer(false)}><RotateCcw size={16} className="text-amber-400" />À revoir</Button>
            <Button variant="success" onClick={() => answer(true)}><Check size={16} />Je connais</Button>
          </div>
        )}
      </div>

      <aside className="glass rounded-3xl p-5 text-sm">
        <p className="font-display text-base font-bold">Comment ça marche</p>
        <ol className="mt-3 grid gap-3 text-muted">
          <li><b className="text-fg">1.</b> Lisez le mot, écoutez-le, essayez de le traduire.</li>
          <li><b className="text-fg">2.</b> Retournez la carte pour vérifier, avec un exemple en contexte.</li>
          <li><b className="text-fg">3.</b> Soyez honnête : « À revoir » renvoie la carte plus loin dans la pile, c’est le principe de la répétition espacée.</li>
        </ol>
        <p className="mt-4 rounded-xl bg-amber-400/10 p-3 text-[13px]"><b>Faux amis</b> signalés dans les astuces : actually, eventually, achieve, journey…</p>
      </aside>
    </div>
  )
}

/* ---------------- Quiz ---------------- */
function Quiz({ level, accent }) {
  const { QUIZ } = useContent()
  const { id: lang } = useLang()
  const { addXp, reportStreak, addMistake } = useApp()
  const [qs, setQs] = useState(() => shuffle(QUIZ[level]).slice(0, QUIZ_SIZE))
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [finished, setFinished] = useState(false)
  const controls = useAnimationControls()
  const btnRefs = useRef([])
  const reset = () => { setQs(shuffle(QUIZ[level]).slice(0, QUIZ_SIZE)); setI(0); setPicked(null); setScore(0); setStreak(0); setFinished(false) }
  
  const q = qs[i]
  const ok = picked != null && picked === q.answer
  const choose = (k) => {
    if (picked != null) return
    setPicked(k)
    track('quiz')
    if (k === q.answer) {
      setScore((s) => s + 1); addXp(10)
      setStreak((s) => { const n = s + 1; reportStreak(n); return n })
      burst(btnRefs.current[k]); floRight()
    } else { setStreak(0); controls.start(shake); addMistake(reviewKeys.quiz(level, q.q, lang)); floWrong() }
  }
  const next = () => {
    if (i + 1 >= qs.length) { setFinished(true); if (score / qs.length >= .75) celebrate(); return }
    setI(i + 1); setPicked(null)
  }
  const full = q.q.replace('___', q.options[q.answer])
  const parts = q.q.split('___')

  if (finished) {
    const pct = score / qs.length
    return (
      <motion.div initial={{ opacity: 0, scale: .95 }} animate={{ opacity: 1, scale: 1 }} className="glass mx-auto flex max-w-xl flex-col items-center rounded-3xl p-8 text-center">
        <svg viewBox="0 0 120 120" className="h-36 w-36 -rotate-90">
          <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" className="text-line/10" strokeWidth="10" />
          <motion.circle cx="60" cy="60" r="52" fill="none" stroke="url(#qg)" strokeWidth="10" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: pct }} transition={{ duration: 1.4, ease: [.16, 1, .3, 1] }} />
          <defs><linearGradient id="qg"><stop stopColor="#6366F1" /><stop offset="1" stopColor="#10B981" /></linearGradient></defs>
        </svg>
        <p className="-mt-[92px] mb-[52px] font-display text-4xl font-extrabold">{score}/{qs.length}</p>
        <p className="font-display text-2xl font-bold">{pct === 1 ? 'Sans faute !' : pct >= .75 ? 'Excellent travail' : pct >= .5 ? 'Bonne base, continuez' : 'On consolide ensemble'}</p>
        <p className="mt-2 text-muted">+{score * 10} XP gagnés au niveau {level}. Relisez les explications : comprendre la règle compte plus que le score.</p>
        <Button className="mt-6" onClick={reset}><RotateCcw size={16} />Nouvelle série</Button>
      </motion.div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <span className="text-sm text-muted">Question {i + 1} / {qs.length}</span>
        <div className="flex items-center gap-2">
          <span className="chip bg-line/5">Score <b className="tabular-nums">{score}</b></span>
          <motion.span key={streak} initial={{ scale: 1.5 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 12 }}
            className={`chip ${streak > 0 ? 'bg-gradient-to-r from-amber-400 to-rose-500 text-white' : 'bg-line/5 text-muted'}`}>
            <Flame size={13} /> Série {streak}
          </motion.span>
        </div>
      </div>
      <LiquidBar value={((i + (picked != null ? 1 : 0)) / qs.length) * 100} className="h-2.5" />

      <AnimatePresence mode="wait">
        <motion.div key={`${level}-${i}`} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: .35, ease: [.16, 1, .3, 1] }}>
          <motion.div animate={controls} className="glass mt-6 rounded-3xl p-6 sm:p-8">
            <p className="text-sm font-medium text-muted">Complétez la phrase</p>
            <p className="mt-3 font-display text-2xl font-bold leading-snug sm:text-3xl">
              {parts[0]}
              <span className={`relative mx-1 inline-block min-w-[90px] rounded-lg border-b-2 px-2 text-center transition-colors ${picked == null ? 'border-indigo-400 text-indigo-400' : ok ? 'border-emerald-500 bg-emerald-500/10 text-emerald-500' : 'border-rose-500 bg-rose-500/10 text-rose-500'}`}>
                <AnimatePresence mode="wait">
                  <motion.span key={picked ?? 'blank'} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} className="inline-block">
                    {picked == null ? '\u00A0?\u00A0' : q.options[picked]}
                  </motion.span>
                </AnimatePresence>
              </span>
              {parts[1]}
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {q.options.map((o, k) => {
                const isAns = k === q.answer, isPick = k === picked
                const st = picked == null ? 'idle' : isAns ? 'right' : isPick ? 'wrong' : 'dim'
                return (
                  <motion.button key={o} ref={(el) => (btnRefs.current[k] = el)} onClick={() => choose(k)} disabled={picked != null}
                    whileHover={picked == null ? { y: -3, scale: 1.01 } : {}} whileTap={picked == null ? { scale: .97 } : {}}
                    animate={st === 'right' ? { scale: [1, 1.06, 1] } : {}}
                    className={`flex min-h-[56px] items-center justify-between rounded-2xl border px-4 py-3 text-left text-[16px] font-semibold transition-colors
                      ${st === 'idle' ? 'border-line/10 bg-line/[0.04] hover:border-indigo-400/60 hover:bg-indigo-500/10' : ''}
                      ${st === 'right' ? 'border-emerald-500 bg-emerald-500/15 text-emerald-500' : ''}
                      ${st === 'wrong' ? 'border-rose-500 bg-rose-500/15 text-rose-500' : ''}
                      ${st === 'dim' ? 'border-line/5 opacity-40' : ''}`}>
                    <span className="flex items-center gap-3"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-line/10 text-xs">{String.fromCharCode(65 + k)}</span>{o}</span>
                    {st === 'right' && <Check size={18} />}{st === 'wrong' && <X size={18} />}
                  </motion.button>
                )
              })}
            </div>

            <AnimatePresence>
              {picked != null && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                  <div className={`mt-5 rounded-2xl border p-4 ${ok ? 'border-emerald-500/30 bg-emerald-500/10' : 'border-rose-500/30 bg-rose-500/10'}`}>
                    <p className={`flex items-center gap-2 font-display font-bold ${ok ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {ok ? <><Sparkles size={16} />Bravo ! {streak >= 2 && `Série de ${streak} 🔥`}</> : <><X size={16} />Pas tout à fait. Réponse : {q.options[q.answer]}</>}
                    </p>
                    <p className="mt-2 text-[15px] leading-relaxed">{q.why}</p>
                    <div className="mt-3 flex items-center gap-3 border-t border-line/10 pt-3">
                      <SpeakBtn text={full} accent={accent} size="h-9 w-9" label="Écouter la phrase complète" />
                      <span className="text-sm text-muted">{full}</span>
                    </div>
                  </div>
                  <Button className="mt-4 w-full sm:w-auto" onClick={next}>{i + 1 >= qs.length ? 'Voir mon score' : 'Question suivante'} <ArrowRight size={16} /></Button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/* ---------------- Prononciation ---------------- */
function Voice({ accent }) {
  const { PRONUNCIATION } = useContent()
  const [sel, setSel] = useState(0)
  const [slow, setSlow] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [charIdx, setCharIdx] = useState(-1)
  const item = PRONUNCIATION[sel]
  const words = useMemo(() => { let pos = 0; return item.text.split(' ').map((w) => { const s = pos; pos += w.length + 1; return { w, s } }) }, [item])
  useEffect(() => () => stopSpeaking(), [])

  const play = () => speak(item.text, {
    accent, rate: slow ? .65 : .95,
    onStart: () => { setPlaying(true); setCharIdx(-1) },
    onEnd: () => { setPlaying(false); setCharIdx(-1) },
    onBoundary: (e) => e.name !== 'sentence' && setCharIdx(e.charIndex),
  })
  const activeWord = words.findIndex((x, k) => charIdx >= x.s && (k === words.length - 1 || charIdx < words[k + 1].s))

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:mx-0 lg:grid lg:overflow-visible">
        {PRONUNCIATION.map((p, k) => (
          <button key={p.text} onClick={() => { stopSpeaking(); setSel(k); setPlaying(false) }}
            className={`relative min-w-[200px] rounded-2xl px-4 py-3 text-left transition-colors lg:min-w-0 ${sel === k ? 'text-fg' : 'text-muted hover:text-fg'}`}>
            {sel === k && <motion.span layoutId="voice-pill" transition={spring} className="glass absolute inset-0 rounded-2xl !border-indigo-500/40" />}
            <span className="relative flex items-center justify-between gap-2"><span className="text-sm font-semibold">{p.focus}</span><span className="chip bg-line/10 !py-0.5 text-[11px]">{p.level}</span></span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={sel} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: .3 }}
          className="glass relative overflow-hidden rounded-3xl p-6 sm:p-8">
          <div aria-hidden className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />
          <p className="relative text-sm font-medium text-muted">{item.focus} · accent {accentLabel(accent)}</p>
          <p className="relative mt-4 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
            {words.map((x, k) => (
              <motion.span key={k} className={`mr-[0.28em] inline-block rounded-md transition-colors ${k === activeWord ? 'text-cyan-500' : ''}`} animate={{ y: k === activeWord ? -4 : 0, scale: k === activeWord ? 1.06 : 1 }} transition={{ duration: .15 }}>
                {x.w}
              </motion.span>
            ))}
          </p>

          {/* Onde sonore */}
          <div className="relative mt-6 flex h-14 items-center gap-1" aria-hidden>
            {Array.from({ length: 40 }).map((_, k) => (
              <motion.span key={k} className="w-1.5 flex-1 rounded-full bg-gradient-to-t from-indigo-500 to-cyan-400"
                animate={playing ? { height: [`${15 + ((k * 37) % 60)}%`, `${30 + ((k * 53) % 70)}%`, `${10 + ((k * 29) % 50)}%`] } : { height: '12%' }}
                transition={playing ? { duration: .5 + (k % 5) * .08, repeat: Infinity, repeatType: 'mirror' } : { duration: .3 }} />
            ))}
          </div>

          <div className="relative mt-6 flex flex-wrap items-center gap-3">
            <Button onClick={play} className="!px-6"><AudioLines size={18} />{playing ? 'Lecture…' : 'Écouter'}</Button>
            <button onClick={() => setSlow((s) => !s)} aria-pressed={slow}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-2xl border px-4 text-sm font-semibold transition-colors ${slow ? 'border-cyan-500 bg-cyan-500/15 text-cyan-500' : 'border-line/10 text-muted hover:text-fg'}`}>
              <Snail size={16} />Ralenti
            </button>
          </div>
          <p className="relative mt-6 flex items-start gap-2 rounded-2xl bg-amber-400/10 p-4 text-[15px]"><Lightbulb size={18} className="mt-0.5 shrink-0 text-amber-400" />{item.tip}</p>
          <p className="relative mt-3 text-[13px] text-muted">Répétez à voix haute juste après l’audio (technique du « shadowing »). Le surlignage mot à mot dépend des voix installées sur votre appareil.</p>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export default function Lab({ app = false }) {
  const { level, setLevel, review } = useApp()
  const dueCount = reviewStats(review).due
  const [mode, setMode] = useState(() => (typeof window !== 'undefined' && window.__lfRoleplay ? 'chat' : 'cards'))
  const L = useLang()
  const { LEVELS } = useContent()
  const [accentChoice, setAccent] = useState('US')
  // En espagnol, une seule voix (Espagne) : le choix US / UK disparaît.
  const accent = L.accents.includes(accentChoice) ? accentChoice : L.defaultAccent
  const supported = speechSupported()
  useEffect(() => {
    // Lien du rappel quotidien : ?revision=1 ouvre directement l’onglet Révision.
    if (new URLSearchParams(location.search).has('revision')) {
      setMode('review')
      history.replaceState(null, '', location.pathname + location.hash)
      setTimeout(() => document.getElementById('labo')?.scrollIntoView(), 400)
    }
    const f = (e) => { if (!(app && e.detail === 'review')) setMode(e.detail) }
    window.addEventListener('lf:mode', f); return () => window.removeEventListener('lf:mode', f)
  }, [])

  return (
    <section id="labo" className="relative py-24 sm:py-32">
      <div aria-hidden className="absolute inset-x-0 top-1/3 -z-0 mx-auto h-[500px] max-w-4xl rounded-full bg-indigo-500/10 blur-[120px]" />
      <div className="wrap relative">
        <SectionHead icon={FlaskConical} eyebrow="Entraînement" title={<>Le labo : <span className="grad-text">testez, ratez, retenez</span></>}
          sub={`Flashcards, quiz, prononciation, coach IA et révision espacée de vos erreurs, au niveau de votre choix. Toutes les phrases ${L.id === 'en' ? 'en anglais s’écoutent avec des voix naturelles, en accent américain ou britannique' : 'en espagnol s’écoutent avec des voix naturelles d’Espagne'}.`} />

        <div className={app ? '' : 'glass rounded-[28px] p-3 sm:p-5'}>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div role="tablist" aria-label="Mode d’exercice" className="no-scrollbar flex gap-0.5 overflow-x-auto sm:gap-1 rounded-2xl bg-line/5 p-1">
              {MODES.filter((m) => !(app && m.id === 'review')).map((m) => (
                <button key={m.id} role="tab" aria-selected={mode === m.id} onClick={() => setMode(m.id)}
                  className={`relative flex min-h-[52px] min-w-[48px] flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-semibold transition-colors sm:min-h-[44px] sm:flex-row sm:gap-2 sm:px-4 sm:text-sm ${mode === m.id ? 'text-white' : 'text-muted hover:text-fg'}`}>
                  {mode === m.id && <motion.span layoutId="mode-pill" transition={spring} className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 shadow-lg" />}
                  <m.icon size={16} className="relative shrink-0" /><span className="relative whitespace-nowrap"><span className="sm:hidden">{m.short}</span><span className="hidden sm:inline">{m.label}</span></span>
                  {m.id === 'review' && dueCount > 0 && <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 sm:h-5 sm:relative sm:right-auto sm:top-auto min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[11px] font-bold text-white">{dueCount}</span>}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {mode !== 'voice' && mode !== 'review' && (
                <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-2xl bg-line/5 p-1" aria-label="Niveau de l’exercice">
                  {LEVELS.map((l) => (
                    <button key={l.id} onClick={() => setLevel(l.id)} aria-pressed={level === l.id}
                      className={`relative min-h-[40px] min-w-[44px] rounded-xl px-2.5 text-sm font-bold transition-colors ${level === l.id ? 'text-fg' : 'text-muted hover:text-fg'}`}>
                      {level === l.id && <motion.span layoutId="lab-level" transition={spring} className="absolute inset-0 rounded-xl bg-card/80 shadow dark:bg-white/10" />}
                      <span className="relative">{l.id}</span>
                    </button>
                  ))}
                </div>
              )}
              {L.accents.length > 1 && <div className="flex gap-1 rounded-2xl bg-line/5 p-1" aria-label="Accent">
                {L.accents.map((a) => (
                  <button key={a} onClick={() => setAccent(a)} aria-pressed={accent === a}
                    className={`relative min-h-[40px] rounded-xl px-3 text-sm font-bold ${accent === a ? 'text-fg' : 'text-muted'}`}>
                    {accent === a && <motion.span layoutId="accent-pill" transition={spring} className="absolute inset-0 rounded-xl bg-card/80 shadow dark:bg-white/10" />}
                    <span className="relative">{a}</span>
                  </button>
                ))}
              </div>}
            </div>
          </div>

          {!supported && <p className="mt-3 rounded-xl bg-amber-400/10 p-3 text-sm">La synthèse vocale n’est pas disponible dans ce navigateur : les exercices fonctionnent, mais sans audio.</p>}

          <div className={app ? 'mt-4' : 'mt-6 min-h-[520px] px-1 pb-2 sm:px-2'}>
            <AnimatePresence mode="wait">
              <motion.div key={mode} initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -20, filter: 'blur(6px)' }} transition={{ duration: .35 }}>
                {mode === 'cards' && <Flashcards key={`${L.id}-${level}`} level={level} accent={accent} />}
                {mode === 'quiz' && <Quiz key={`${L.id}-${level}`} level={level} accent={accent} />}
                {mode === 'voice' && <Voice key={L.id} accent={accent} />}
                {mode === 'chat' && <Coach key={L.id} level={level} accent={accent} />}
                {mode === 'review' && <Review accent={accent} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
