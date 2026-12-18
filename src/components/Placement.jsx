import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Compass, ArrowRight, Check, Sparkles, RotateCcw, Unlock, FlaskConical, Gauge } from 'lucide-react'
import { content } from '../data/index.js'
import { Button, LiquidBar, spring } from './ui.jsx'
import { useApp, scrollToId } from '../lib/store.jsx'
import { celebrate } from '../lib/fx.js'
import Mascot from './Mascot.jsx'

const TOTAL = 5

// Test adaptatif (méthode en escalier) : bonne réponse → niveau supérieur, erreur → niveau inférieur.
// Estimation finale : niveau de la dernière question si elle est réussie, sinon le niveau juste en dessous.
function pickQuestion(C, levelIdx, used) {
  const { PLACEMENT, LEVEL_IDS } = C
  const id = LEVEL_IDS[levelIdx]
  const all = PLACEMENT[id].map((q, i) => ({ ...q, key: `${id}-${i}`, level: id, levelIdx }))
  const fresh = all.filter((q) => !used.includes(q.key))
  const pool = fresh.length ? fresh : all // sécurité : jamais de question manquante
  return pool[Math.floor(Math.random() * pool.length)]
}

export default function Placement() {
  const { placementOpen, closePlacement, setDetected, setLevel, addXp, lang } = useApp()
  const C = content(lang)
  const { LEVELS, LEVEL_IDS } = C
  const START = C.placementStart // départ : B1 en anglais, A2 en espagnol
  const [step, setStep] = useState('intro') // intro | quiz | analyzing | result
  const [history, setHistory] = useState([])
  const [q, setQ] = useState(null)
  const [picked, setPicked] = useState(null)
  const [result, setResult] = useState(null)
  const dialogRef = useRef(null)

  const reset = () => { setStep('intro'); setHistory([]); setQ(null); setPicked(null); setResult(null) }
  useEffect(() => { if (placementOpen) reset() }, [placementOpen])

  useEffect(() => {
    if (!placementOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') closePlacement()
      if (e.key === 'Tab' && dialogRef.current) {
        const f = dialogRef.current.querySelectorAll('button:not([disabled])')
        if (!f.length) return
        const first = f[0], last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    window.addEventListener('keydown', onKey)
    setTimeout(() => dialogRef.current?.querySelector('button[data-autofocus]')?.focus(), 80)
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey) }
  }, [placementOpen, step])

  const start = () => { setHistory([]); setQ(pickQuestion(C, START, [])); setStep('quiz') }

  const answer = (k) => {
    if (picked != null) return
    setPicked(k)
    const ok = k === q.answer
    const h = [...history, { key: q.key, level: q.level, levelIdx: q.levelIdx, ok }]
    setTimeout(() => {
      setHistory(h); setPicked(null)
      if (h.length >= TOTAL) {
        const last = h[h.length - 1]
        const idx = last.ok ? last.levelIdx : Math.max(0, last.levelIdx - 1)
        setResult(LEVEL_IDS[idx]); setStep('analyzing')
        setTimeout(() => { setStep('result'); celebrate() }, 1900)
      } else {
        const nextIdx = ok ? Math.min(LEVEL_IDS.length - 1, q.levelIdx + 1) : Math.max(0, q.levelIdx - 1)
        setQ(pickQuestion(C, nextIdx, h.map((x) => x.key)))
      }
    }, 650)
  }

  const unlock = (target) => {
    setDetected(result); setLevel(result); addXp(20); closePlacement()
    setTimeout(() => scrollToId(target), 350)
  }

  const L = result && LEVELS.find((l) => l.id === result)
  const curIdx = q ? q.levelIdx : START

  return (
    <AnimatePresence>
      {placementOpen && (
        <motion.div className="fixed inset-0 z-[70] flex items-end justify-center p-0 sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div className="absolute inset-0 bg-[#090D16]/70 backdrop-blur-md" onClick={closePlacement} aria-hidden />
          <motion.div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="pt-title"
            initial={{ y: 80, scale: .94, opacity: 0, rotateX: 12 }} animate={{ y: 0, scale: 1, opacity: 1, rotateX: 0 }} exit={{ y: 60, scale: .96, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 26 }} style={{ transformPerspective: 1200 }}
            className="relative max-h-[94svh] w-full max-w-2xl overflow-y-auto rounded-t-[28px] border border-line/10 bg-bg shadow-[0_40px_120px_-20px_rgba(99,102,241,.45)] sm:rounded-[28px]">
            <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
              <motion.div animate={{ x: [0, 40, 0], y: [0, 30, 0] }} transition={{ duration: 10, repeat: Infinity }} className="absolute -left-20 -top-24 h-72 w-72 rounded-full bg-indigo-500/25 blur-3xl" />
              <motion.div animate={{ x: [0, -30, 0], y: [0, -20, 0] }} transition={{ duration: 12, repeat: Infinity }} className="absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl" />
            </div>

            <div className="relative p-6 sm:p-8">
              <div className="flex items-center justify-between gap-3">
                <span className="eyebrow"><Compass size={14} className="text-cyan-500" />Test de placement adaptatif</span>
                <button onClick={closePlacement} aria-label="Fermer le test" className="flex h-11 w-11 items-center justify-center rounded-full border border-line/10 hover:bg-line/5"><X size={18} /></button>
              </div>

              <AnimatePresence mode="wait">
                {step === 'intro' && (
                  <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="mt-6">
                    <h2 id="pt-title" className="text-3xl font-extrabold leading-tight sm:text-4xl">Trouvons votre niveau <span className="grad-text">en 5 questions</span></h2>
                    <p className="mt-3 text-[16px] text-muted">Le test démarre au niveau B1 et s’adapte à chaque réponse : plus difficile si vous réussissez, plus simple si vous vous trompez. Répondez sans dictionnaire, au feeling.</p>
                    <div className="mt-6 grid gap-3 sm:grid-cols-3">
                      {[[Gauge, '5 questions', 'environ 1 minute'], [Sparkles, 'Adaptatif', `${LEVEL_IDS[0]} → ${LEVEL_IDS.at(-1)}`], [Unlock, 'Résultat', 'débloque votre parcours']].map(([I, a, b]) => (
                        <div key={a} className="rounded-2xl border border-line/10 bg-line/[0.03] p-4"><I size={18} className="text-indigo-400" /><p className="mt-2 font-semibold">{a}</p><p className="text-sm text-muted">{b}</p></div>
                      ))}
                    </div>
                    <Button data-autofocus onClick={start} className="mt-7 w-full !py-4 text-base">Commencer le test <ArrowRight size={18} /></Button>
                  </motion.div>
                )}

                {step === 'quiz' && q && (
                  <motion.div key="quiz" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-6">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold">Question {history.length + 1} <span className="text-muted">/ {TOTAL}</span></span>
                      <div className="flex gap-1.5" aria-hidden>
                        {Array.from({ length: TOTAL }).map((_, i) => (
                          <motion.span key={i} layout className={`h-2 rounded-full ${i < history.length ? 'w-2 bg-indigo-400' : i === history.length ? 'w-6 bg-gradient-to-r from-indigo-500 to-cyan-500' : 'w-2 bg-line/15'}`} transition={spring} />
                        ))}
                      </div>
                    </div>
                    <LiquidBar value={(history.length / TOTAL) * 100} className="mt-3 h-2.5" />

                    {/* Jauge de difficulté adaptative */}
                    <div className="mt-4 flex items-center gap-3 text-xs text-muted">
                      <span>Difficulté</span>
                      <div className="relative flex flex-1 gap-1">
                        {LEVEL_IDS.map((id, i) => <span key={id} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${i <= curIdx ? 'bg-gradient-to-r from-indigo-500 to-cyan-500' : 'bg-line/10'}`} />)}
                      </div>
                    </div>

                    <AnimatePresence mode="wait">
                      <motion.div key={q.key} initial={{ opacity: 0, x: 50, filter: 'blur(6px)' }} animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, x: -50, filter: 'blur(6px)' }} transition={{ duration: .35, ease: [.16, 1, .3, 1] }}>
                        <h2 id="pt-title" className="mt-6 font-display text-2xl font-bold leading-snug sm:text-[28px]">
                          {q.q.split('___')[0]}<span className="mx-1 inline-block min-w-[70px] border-b-2 border-indigo-400 text-center text-indigo-400">{picked != null ? q.options[picked] : '?'}</span>{q.q.split('___')[1]}
                        </h2>
                        <div className="mt-6 grid gap-3 sm:grid-cols-2">
                          {q.options.map((o, k) => (
                            <motion.button key={o} data-autofocus={k === 0 ? true : undefined} onClick={() => answer(k)} disabled={picked != null}
                              whileHover={picked == null ? { y: -3 } : {}} whileTap={{ scale: .97 }}
                              animate={picked === k ? { scale: [1, 1.04, 1] } : picked != null ? { opacity: .4 } : { opacity: 1 }}
                              className={`flex min-h-[56px] items-center gap-3 rounded-2xl border px-4 text-left text-[16px] font-semibold transition-colors ${picked === k ? 'border-indigo-500 bg-indigo-500/15' : 'border-line/10 bg-line/[0.04] hover:border-indigo-400/60 hover:bg-indigo-500/10'}`}>
                              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-line/10 text-xs">{String.fromCharCode(65 + k)}</span>{o}
                            </motion.button>
                          ))}
                        </div>
                        <p className="mt-5 text-center text-xs text-muted">Pas de correction pendant le test : on vous montre tout à la fin.</p>
                      </motion.div>
                    </AnimatePresence>
                  </motion.div>
                )}

                {step === 'analyzing' && (
                  <motion.div key="an" initial={{ opacity: 0, scale: .95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }} className="flex flex-col items-center py-16 text-center">
                    <div className="relative h-28 w-28">
                      <motion.div className="absolute inset-0 rounded-full border-4 border-line/10 border-t-indigo-500 border-r-cyan-500" animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} />
                      <motion.div className="absolute inset-4 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 blur-md" animate={{ scale: [.8, 1.1, .8], opacity: [.5, 1, .5] }} transition={{ duration: 1.2, repeat: Infinity }} />
                    </div>
                    <h2 id="pt-title" className="mt-8 text-2xl font-extrabold">Analyse de vos réponses…</h2>
                    <motion.p className="mt-2 text-muted" animate={{ opacity: [.4, 1, .4] }} transition={{ duration: 1.5, repeat: Infinity }}>Calibrage sur l’échelle CECR</motion.p>
                  </motion.div>
                )}

                {step === 'result' && L && (
                  <motion.div key="res" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 text-center">
                    <Mascot mood="cheer" className="mx-auto -mb-6 h-32 w-28" title="Flo fête votre résultat" />
                    <p className="text-sm font-medium text-muted">Votre niveau estimé</p>
                    <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 180, damping: 12, delay: .1 }}
                      className="relative mx-auto mt-4 flex h-36 w-36 items-center justify-center">
                      <motion.div className="absolute inset-0 rounded-[36px] opacity-60 blur-2xl" style={{ background: L.color }} animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 2.5, repeat: Infinity }} />
                      <div className="relative flex h-full w-full items-center justify-center rounded-[36px] text-white shadow-2xl" style={{ background: `linear-gradient(135deg, ${L.color}, #6366F1)` }}>
                        <span className="font-display text-6xl font-extrabold">{L.id}</span>
                      </div>
                    </motion.div>
                    <motion.h2 id="pt-title" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .35 }} className="mt-5 text-3xl font-extrabold">{L.name}</motion.h2>
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .45 }} className="mx-auto mt-2 max-w-md text-muted">{L.goal}</motion.p>

                    <div className="mt-6 flex justify-center gap-2">
                      {history.map((h, i) => (
                        <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .55 + i * .08 }}
                          className={`flex w-14 flex-col items-center rounded-xl border py-2 text-xs font-bold ${h.ok ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500' : 'border-rose-500/40 bg-rose-500/10 text-rose-500'}`}>
                          {h.ok ? <Check size={14} /> : <X size={14} />}<span className="mt-1">{h.level}</span>
                        </motion.div>
                      ))}
                    </div>
                    <p className="mt-3 text-xs text-muted">Parcours de la difficulté pendant le test. Estimation indicative : un test de 5 questions ne remplace pas une certification officielle.</p>

                    <div className="mt-7 grid gap-3 sm:grid-cols-2">
                      <Button data-autofocus onClick={() => unlock('parcours')} className="!py-4"><Unlock size={18} />Débloquer mon parcours {L.id}</Button>
                      <Button variant="ghost" onClick={() => unlock('labo')} className="!py-4"><FlaskConical size={18} />S’entraîner au niveau {L.id}</Button>
                    </div>
                    <button onClick={reset} className="mt-4 inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-muted hover:text-fg"><RotateCcw size={14} />Refaire le test</button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
