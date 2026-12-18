import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { MessagesSquare, Play, Square, Volume2, Languages, EyeOff, Check, X, ChevronLeft, Bot, RotateCcw, Sparkles } from 'lucide-react'
import { SectionHead, Button } from './ui.jsx'
import Mascot from './Mascot.jsx'
import { useApp } from '../lib/store.jsx'
import { speak, stopSpeaking } from '../lib/speech.js'
import { keys as reviewKeys } from '../lib/review.js'
import { floRight, floWrong, floSay } from '../lib/flo.js'
import { useContent, useLang } from '../lib/useContent.js'

// Voix des personnages : enregistrements homme / femme (d.voices) ; hauteur différente en secours (voix du navigateur).
const VOICE = { A: { pitch: .85, rate: .92 }, B: { pitch: 1.2, rate: .92 } }
const shuffle = (a) => a.map((v, i) => [Math.random(), v, i]).sort((x, y) => x[0] - y[0]).map(([, v, i]) => ({ v, i }))

/** Lance la conversation avec Flo (coach IA) dans la situation du dialogue. */
export function startRoleplay(dialogue) {
  window.__lfRoleplay = { id: `dlg-${dialogue.id}`, level: dialogue.level }
  window.dispatchEvent(new CustomEvent('lf:goto', { detail: 'labo' }))
  setTimeout(() => {
    window.dispatchEvent(new CustomEvent('lf:mode', { detail: 'chat' }))
    window.dispatchEvent(new CustomEvent('lf:roleplay', { detail: window.__lfRoleplay }))
    if (!window.__lfApp) document.getElementById('labo')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, 80)
}

function Comprehension({ d, done, onPassed }) {
  const { addXp, addMistake } = useApp()
  const [round, setRound] = useState(0)
  const [picked, setPicked] = useState({})
  const qs = useMemo(() => d.questions.map((q) => ({ ...q, opts: shuffle(q.o) })), [d, round])
  const answered = Object.keys(picked).length
  const score = qs.filter((q, i) => picked[i] === q.a).length
  const finished = answered === qs.length
  const passed = finished && score >= Math.ceil(qs.length * 2 / 3)
  const pick = (i, oi) => {
    if (picked[i] !== undefined) return
    const next = { ...picked, [i]: oi }
    setPicked(next)
    if (oi === qs[i].a) { addXp(5); floRight() } else { addMistake(reviewKeys.dialogue(d.id, i)); floWrong() }
    if (Object.keys(next).length === qs.length) {
      const sc = qs.filter((q, k) => next[k] === q.a).length
      if (sc >= Math.ceil(qs.length * 2 / 3) && !done) { addXp(10); onPassed(); setTimeout(() => floSay('cheer', 'Dialogue compris ! +10 XP 🎉'), 800) }
    }
  }
  return (
    <div>
      <ol className="grid gap-4">
        {qs.map((q, i) => {
          const p = picked[i]
          return (
            <li key={`${round}-${i}`}>
              <p className="text-[15px] font-semibold">{i + 1}. {q.q}</p>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                {q.opts.map(({ v, i: oi }) => {
                  const st = p === undefined ? 'idle' : oi === q.a ? 'ok' : oi === p ? 'ko' : 'off'
                  return (
                    <button key={oi} type="button" disabled={p !== undefined} onClick={() => pick(i, oi)}
                      className={`flex min-h-[48px] items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm transition-colors ${
                        st === 'idle' ? 'border-line/10 hover:border-indigo-500/60 hover:bg-indigo-500/10'
                        : st === 'ok' ? 'border-emerald-500/60 bg-emerald-500/15 font-semibold'
                        : st === 'ko' ? 'border-rose-500/60 bg-rose-500/15' : 'border-line/10 opacity-50'}`}>
                      {st === 'ok' && <Check size={15} className="shrink-0 text-emerald-500" />}{st === 'ko' && <X size={15} className="shrink-0 text-rose-500" />}<span>{v}</span>
                    </button>
                  )
                })}
              </div>
              {p !== undefined && <p className="mt-2 text-sm text-muted"><span className={p === q.a ? 'font-semibold text-emerald-600 dark:text-emerald-400' : 'font-semibold text-rose-600 dark:text-rose-400'}>{p === q.a ? 'Exact. ' : 'Pas tout à fait. '}</span>{q.why}</p>}
            </li>
          )
        })}
      </ol>
      {finished && (
        <div className={`mt-4 flex flex-wrap items-center gap-3 rounded-2xl p-3 ${passed ? 'bg-emerald-500/10' : 'bg-amber-500/10'}`}>
          <Mascot mood={passed ? 'cheer' : 'think'} className="h-14 w-12 shrink-0" title="Flo" />
          <p className="min-w-0 flex-1 text-sm"><b>{score} / {qs.length}</b> — {passed ? 'Tu as bien compris le dialogue.' : 'Réécoute le dialogue avec la traduction, puis réessaie.'}</p>
          <button type="button" onClick={() => { setPicked({}); setRound((r) => r + 1) }} className="chip min-h-[44px] w-full justify-center bg-line/5 !px-3 font-semibold hover:bg-line/10 sm:w-auto"><RotateCcw size={14} />Recommencer</button>
        </div>
      )}
    </div>
  )
}

function Dialogue({ d, accent, onBack }) {
  const { dialoguesDone, completeDialogue } = useApp()
  const done = dialoguesDone.includes(d.id)
  const [playing, setPlaying] = useState(-1)
  const [showFr, setShowFr] = useState(false)
  const [hideText, setHideText] = useState(false)
  const [revealed, setRevealed] = useState(() => new Set())
  const run = useRef(0)
  const lineRefs = useRef([])
  const top = useRef(null)

  useEffect(() => { top.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }) }, [d])
  useEffect(() => () => { run.current++; stopSpeaking() }, [])

  const sayLine = (i, chain) => {
    const id = chain ?? ++run.current
    const [who, en] = d.lines[i]
    setPlaying(i)
    lineRefs.current[i]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    speak(en, {
      accent, ...VOICE[who], voice: d.voices?.[who] || 'f',
      onEnd: () => {
        if (run.current !== id) return
        if (chain !== undefined && i + 1 < d.lines.length) setTimeout(() => run.current === id && sayLine(i + 1, id), 350)
        else setPlaying(-1)
      },
    })
  }
  const playAll = () => {
    if (playing >= 0) { run.current++; stopSpeaking(); setPlaying(-1); return }
    sayLine(0, ++run.current)
  }

  return (
    <div ref={top} style={{ scrollMarginTop: 90 }} className="glass rounded-3xl p-4 sm:p-6">
      <button type="button" onClick={onBack} className="-ml-1 inline-flex min-h-[44px] items-center gap-1 rounded-xl px-2 text-sm font-semibold text-muted hover:text-fg"><ChevronLeft size={18} />Tous les dialogues</button>
      <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-muted">Dialogue · {d.level}{done && ' · compris ✓'}</p>
      <h3 className="font-display text-xl font-extrabold leading-tight sm:text-2xl">{d.title}</h3>
      <p className="text-[15px] text-muted">{d.fr} · {d.speakers.A} et {d.speakers.B}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button onClick={playAll} className="!px-4">{playing >= 0 ? <><Square size={15} />Arrêter</> : <><Play size={16} />Écouter tout</>}</Button>
        <button type="button" onClick={() => setShowFr((v) => !v)} aria-pressed={showFr}
          className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border px-3.5 text-sm font-semibold ${showFr ? 'border-indigo-500 bg-indigo-500/15 text-indigo-600 dark:text-indigo-300' : 'border-line/10 text-muted'}`}><Languages size={16} />Traduction</button>
        <button type="button" onClick={() => { setHideText((v) => !v); setRevealed(new Set()) }} aria-pressed={hideText}
          className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border px-3.5 text-sm font-semibold ${hideText ? 'border-cyan-500 bg-cyan-500/15 text-cyan-600 dark:text-cyan-300' : 'border-line/10 text-muted'}`}><EyeOff size={16} />Écoute seule</button>
      </div>
      {hideText && <p className="mt-2 text-sm text-muted">Entraîne ton oreille : écoute sans lire, puis touche une réplique pour la révéler.</p>}

      <ol className="mt-4 grid gap-2.5">
        {d.lines.map(([who, en, fr], i) => {
          const mine = who === 'B'
          const hidden = hideText && !revealed.has(i)
          return (
            <li key={i} ref={(el) => (lineRefs.current[i] = el)} style={{ scrollMarginTop: 90, scrollMarginBottom: 100 }}
              className={`flex max-w-[92%] flex-col ${mine ? 'items-end self-end' : 'items-start self-start'}`}>
              <span className="mb-0.5 px-1 text-xs font-semibold text-muted">{d.speakers[who]}</span>
              <div className={`flex items-start gap-2 rounded-2xl px-3 py-2.5 transition-shadow ${mine ? 'rounded-br-md bg-indigo-500 text-white' : 'rounded-bl-md border border-line/10 bg-bg/60'} ${playing === i ? 'ring-2 ring-cyan-400' : ''}`}>
                <button type="button" onClick={() => { run.current++; sayLine(i) }} aria-label={`Écouter la réplique de ${d.speakers[who]}`}
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${mine ? 'bg-white/20' : 'bg-indigo-500 text-white'}`}><Volume2 size={15} /></button>
                <div className="min-w-0">
                  {hidden ? (
                    <button type="button" onClick={() => setRevealed((s) => new Set(s).add(i))} className={`text-left text-[15px] italic ${mine ? 'text-white/80' : 'text-muted'}`}>Toucher pour révéler</button>
                  ) : <p className="text-[15px] font-medium leading-snug">{en}</p>}
                  {showFr && !hidden && <p className={`mt-1 text-sm ${mine ? 'text-white/80' : 'text-muted'}`}>{fr}</p>}
                </div>
              </div>
            </li>
          )
        })}
      </ol>

      <div className="mt-6 rounded-2xl border border-line/10 p-4">
        <p className="font-display font-extrabold">Expressions clés</p>
        <ul className="mt-2 grid gap-2 sm:grid-cols-2">
          {d.phrases.map(([en, fr]) => (
            <li key={en}>
              <button type="button" onClick={() => speak(en.replace(/…/g, ''), { accent, rate: .9 })} className="flex w-full items-start gap-2 rounded-xl bg-line/[0.04] p-2.5 text-left hover:bg-line/[0.08]">
                <Volume2 size={15} className="mt-1 shrink-0 text-indigo-500" /><span><span className="block font-semibold">{en}</span><span className="block text-sm text-muted">{fr}</span></span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 rounded-2xl border border-line/10 p-4">
        <p className="mb-3 font-display font-extrabold">As-tu bien compris ?</p>
        <Comprehension d={d} done={done} onPassed={() => completeDialogue(d.id)} />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-gradient-to-r from-emerald-500/15 to-cyan-500/15 p-4">
        <Mascot mood="listen" className="h-16 w-14 shrink-0" title="Flo" />
        <div className="min-w-0 flex-1">
          <p className="font-display font-extrabold">Rejoue la scène avec Flo</p>
          <p className="text-sm text-muted">Tu joues {d.roleplay.learner} ; Flo te répond et corrige chaque phrase.</p>
        </div>
        <Button onClick={() => { run.current++; stopSpeaking(); startRoleplay(d) }} className="w-full sm:w-auto"><Bot size={17} />Rejouer avec Flo</Button>
      </div>
    </div>
  )
}

export default function Dialogues({ app = false }) {
  const { dialoguesDone, level } = useApp()
  const [open, setOpen] = useState(null)
  const [lvl, setLvl] = useState('all')
  const { DIALOGUES, DIALOGUE_COUNT, LEVELS } = useContent()
  const L = useLang()
  const [accentChoice, setAccent] = useState('UK')
  const accent = L.accents.includes(accentChoice) ? accentChoice : L.pronAccent
  useEffect(() => { setOpen(null); setLvl('all') }, [L.id])
  const doneHere = DIALOGUES.filter((x) => dialoguesDone.includes(x.id)).length
  const d = DIALOGUES.find((x) => x.id === open)
  const list = lvl === 'all' ? DIALOGUES : DIALOGUES.filter((x) => x.level === lvl)

  return (
    <section id="dialogues" className="relative py-20 sm:py-28">
      <div className="wrap">
        {!app && (
          <SectionHead icon={MessagesSquare} eyebrow="Dialogues" title={<>Écoute la vraie vie, <span className="grad-text">puis joue-la avec Flo</span></>}
            sub={`${DIALOGUE_COUNT} mises en situation de la vie réelle : audio réplique par réplique, traduction, compréhension, puis tu rejoues la scène avec le coach IA.`} />
        )}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold"><span className="tabular-nums">{doneHere}</span> / {DIALOGUE_COUNT} dialogues compris</p>
          {L.accents.length > 1 && <div className="flex gap-1 rounded-2xl bg-line/5 p-1" role="group" aria-label="Accent">
            {L.accents.map((a) => (
              <button key={a} type="button" onClick={() => setAccent(a)} aria-pressed={accent === a}
                className={`min-h-[40px] rounded-xl px-3 text-sm font-bold ${accent === a ? 'bg-indigo-500 text-white' : 'text-muted'}`}>{a}</button>
            ))}
          </div>}
        </div>
        {d ? (
          <Dialogue key={d.id} d={d} accent={accent} onBack={() => setOpen(null)} />
        ) : (
          <>
            <div className="no-scrollbar -mx-4 mb-3 overflow-x-auto px-4 pt-1">
              <div className="flex w-max gap-1.5" role="group" aria-label="Filtrer par niveau">
                {[['all', 'Tous'], ...LEVELS.map((l) => [l.id, l.id])].map(([id, label]) => (
                  <button key={id} type="button" onClick={() => setLvl(id)} aria-pressed={lvl === id}
                    className={`min-h-[40px] rounded-xl px-3.5 text-sm font-bold ${lvl === id ? 'bg-indigo-500 text-white' : 'border border-line/10 text-muted'} ${id === level && lvl !== id ? 'ring-1 ring-indigo-500/40' : ''}`}>{label}</button>
                ))}
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((x) => {
                const ok = dialoguesDone.includes(x.id)
                return (
                  <motion.button key={x.id} type="button" onClick={() => setOpen(x.id)} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    className={`glass flex items-center gap-3 rounded-3xl p-4 text-left hover:border-indigo-500/40 ${ok ? 'ring-1 ring-emerald-500/40' : ''}`}>
                    <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white ${ok ? 'bg-emerald-500' : 'bg-gradient-to-br from-emerald-500 to-cyan-500'}`}>{ok ? <Check size={20} /> : <MessagesSquare size={20} />}</span>
                    <span className="min-w-0 flex-1">
                      <span className="chip bg-line/10 !px-2 !py-0.5 text-[11px]">{x.level}</span>
                      <span className="mt-1 block font-display font-extrabold leading-tight">{x.title}</span>
                      <span className="block text-sm text-muted">{x.fr}</span>
                    </span>
                  </motion.button>
                )
              })}
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-muted"><Sparkles size={12} className="text-indigo-400" />Les voix sont celles de ton appareil ; elles varient selon le téléphone ou l’ordinateur.</p>
          </>
        )}
      </div>
    </section>
  )
}
