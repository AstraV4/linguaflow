import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Mic, MicOff, Volume2, VolumeX, Languages, Bot, Sparkles, RotateCcw, Wand2, Lightbulb, AlertCircle, PencilLine, Check } from 'lucide-react'
import { SCENARIOS, getCoach, getDictation } from '../lib/ai.js'
import { speakFlo, stopFlo, floVoiceAvailable } from '../lib/floVoice.js'
import { burst } from '../lib/fx.js'
import Mascot from './Mascot.jsx'
import { useApp } from '../lib/store.jsx'
import { spring } from './ui.jsx'
import { LANGS } from '../lib/lang.js'
import { track } from '../lib/analytics.js'

function Bubble({ m, accent, speaking, onSay }) {
  const [showFr, setShowFr] = useState(false)
  const ai = m.role === 'ai'
  return (
    <motion.div layout initial={{ opacity: 0, y: 16, scale: .94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={spring}
      className={`flex max-w-[88%] flex-col gap-2 ${ai ? 'self-start' : 'self-end items-end'}`}>
      {/* Correction de la phrase de l'apprenant */}
      {!ai && m.correction && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="order-2 w-full overflow-hidden">
          <div className="rounded-2xl border border-amber-400/40 bg-amber-400/10 p-3 text-sm">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400"><PencilLine size={13} />Correction</p>
            <p className="mt-1 text-muted line-through decoration-rose-500/70">{m.correction.original}</p>
            <p className="font-semibold text-emerald-600 dark:text-emerald-400">{m.correction.corrected}</p>
            <p className="mt-1">{m.correction.explanation_fr}</p>
          </div>
        </motion.div>
      )}
      {!ai && m.checked && !m.correction && (
        <span className="order-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400"><Check size={13} />Phrase correcte</span>
      )}
      <div className={`rounded-2xl px-4 py-3 text-[15px] leading-relaxed ${ai ? 'rounded-bl-md border border-line/10 bg-bg/60' : 'rounded-br-md bg-indigo-500 text-white'}`}>
        {ai && <Bot size={14} className="mb-1 text-emerald-500" />}
        <p>{m.text}</p>
        <AnimatePresence>
          {ai && showFr && m.fr && (
            <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-2 overflow-hidden border-t border-line/10 pt-2 text-sm text-muted">{m.fr}</motion.p>
          )}
        </AnimatePresence>
        {ai && (
          <div className="mt-2 flex gap-1">
            <button onClick={() => onSay(m.text)} aria-label={speaking ? 'Arrêter' : 'Écouter la réponse avec la voix de Flo'} className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2 text-xs font-semibold hover:bg-line/5 hover:text-fg ${speaking ? 'text-indigo-500' : 'text-muted'}`}>{speaking ? <><span className="h-2 w-2 animate-pulse rounded-full bg-indigo-500" />Flo parle…</> : <><Volume2 size={14} />Écouter</>}</button>
            {m.fr && <button onClick={() => setShowFr((s) => !s)} aria-pressed={showFr} className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-muted hover:bg-line/5 hover:text-fg"><Languages size={14} />{showFr ? 'Masquer' : 'Traduire'}</button>}
          </div>
        )}
      </div>
      {ai && m.tip && (
        <p className="flex items-start gap-1.5 rounded-xl bg-cyan-500/10 px-3 py-2 text-sm"><Lightbulb size={14} className="mt-0.5 shrink-0 text-cyan-500" />{m.tip}</p>
      )}
    </motion.div>
  )
}

export default function Coach({ level, accent }) {
  const { addXp, setLevel, profile, updateProfile, lang } = useApp()
  const L = LANGS[lang]
  const lname = L.label.toLowerCase() // « anglais » / « espagnol »
  const scenarios = SCENARIOS.filter((x) => x.lang === lang)
  // Voix de Flo : lecture automatique des réponses (réglable, mémorisée sur l'appareil).
  const [autoVoice, setAutoVoice] = useState(() => { try { return localStorage.getItem('lf:flo-voice') !== 'off' } catch { return true } })
  const [saying, setSaying] = useState(null) // texte en cours de lecture
  const [realVoice, setRealVoice] = useState(false)
  useEffect(() => { floVoiceAvailable().then(setRealVoice) }, [])
  useEffect(() => () => stopFlo(), [])
  const say = (text) => {
    if (saying === text) { stopFlo(); setSaying(null); return }
    setSaying(text)
    speakFlo(text, { lang, onEnd: () => setSaying((t) => (t === text ? null : t)) })
  }
  const toggleVoice = () => setAutoVoice((v) => { const n = !v; try { localStorage.setItem('lf:flo-voice', n ? 'on' : 'off') } catch {} ; if (!n) { stopFlo(); setSaying(null) } return n })
  const [sample, setSample] = useState(undefined) // undefined = chargement, null = indisponible
  const [dict, setDict] = useState(null)
  const [scenario, setScenario] = useState(scenarios[0])
  const [msgs, setMsgs] = useState([{ role: 'ai', text: scenarios[0].opener }])
  const [suggestions, setSuggestions] = useState([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [listening, setListening] = useState(false)
  const [partial, setPartial] = useState('')
  const scroller = useRef(null)
  const abortRef = useRef(null)
  const sendRef = useRef(null)

  useEffect(() => {
    let alive = true
    getCoach().then((c) => alive && setSample(() => c))
    getDictation(lang).then((d) => {
      if (!alive || !d) return
      setDict(() => d)
      d.onPartial(({ text }) => setPartial(text))
      d.onFinal(({ text }) => { setPartial(''); setInput((v) => (v ? v.trimEnd() + ' ' : '') + text) })
      d.onState(({ state }) => setListening(state === 'listening'))
    })
    return () => { alive = false; abortRef.current?.abort() }
  }, [])

  useEffect(() => { const el = scroller.current; el && el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' }) }, [msgs, busy])

  // « Rejouer avec Flo » depuis un dialogue : ouvre le scénario correspondant, au niveau du dialogue.
  useEffect(() => {
    const open = (rp) => {
      const sc = rp && scenarios.find((x) => x.id === rp.id)
      if (!sc) return
      window.__lfRoleplay = null
      if (rp.level) setLevel(rp.level)
      restart(sc)
    }
    open(window.__lfRoleplay)
    const f = (e) => open(e.detail)
    window.addEventListener('lf:roleplay', f)
    return () => window.removeEventListener('lf:roleplay', f)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const restart = (sc = scenario) => {
    abortRef.current?.abort(); stopFlo(); setSaying(null)
    setScenario(sc); setMsgs([{ role: 'ai', text: sc.opener }]); setSuggestions([]); setError(''); setBusy(false); setInput('')
  }

  const send = async (raw) => {
    const text = (raw ?? input).trim()
    if (!text || busy || !sample) return
    if (listening && dict) { try { await dict.stop() } catch {} }
    const history = [...msgs, { role: 'me', text }]
    setMsgs(history); setInput(''); setSuggestions([]); setError(''); setBusy(true)
    const ctrl = new AbortController(); abortRef.current = ctrl
    try {
      const r = await sample.ask(level, scenario, history, ctrl.signal)
      if (ctrl.signal.aborted) return
      const correction = r.correction
      setMsgs((cur) => {
        const copy = [...cur]
        const last = copy.length - 1
        if (copy[last]?.role === 'me') copy[last] = { ...copy[last], correction, checked: true }
        copy.push({ role: 'ai', text: r.reply, fr: r.fr, tip: r.tip })
        return copy
      })
      setSuggestions(r.suggestions)
      track('coach')
      if (!profile.coachUsed) updateProfile({ coachUsed: true })
      if (autoVoice) say(r.reply)
      addXp(correction ? 5 : 10)
      if (!correction) burst(sendRef.current)
    } catch (e) {
      if (ctrl.signal.aborted) return
      if (e?.code === 'not_granted') { setSample(null); return }
      setError({
        rate_limited: 'Beaucoup de messages en peu de temps : patientez une minute puis réessayez.',
        refusal: 'Le coach ne peut pas répondre à ce message. Reformulez ou changez de sujet.',
        network: 'Connexion impossible au coach. Vérifiez votre connexion puis réessayez.',
      }[e?.code] || 'La réponse n’a pas pu être générée. Réessayez.')
      setMsgs((cur) => cur.slice(0, -1)); setInput(text)
    } finally { if (abortRef.current === ctrl) setBusy(false) }
  }

  const toggleMic = () => {
    if (!dict) return
    if (listening) { dict.stop().catch(() => {}); return }
    dict.start().catch((e) => { if (e?.code === 'not_granted') setDict(null) })
  }

  if (sample === null) {
    return (
      <div className="glass mx-auto max-w-xl rounded-3xl p-8 text-center">
        <AlertCircle className="mx-auto text-amber-400" />
        <p className="mt-3 font-display text-xl font-bold">Le coach IA n’est pas disponible ici</p>
        <p className="mt-2 text-muted">Le coach s’appuie sur Claude et n’est pas encore activé sur cette version du site. Les flashcards, le quiz et la prononciation restent entièrement utilisables.</p>
      </div>
    )
  }

  return (
    <div className="coach-grid grid gap-5 lg:grid-cols-[260px_1fr]">
      <div>
        <p className="mb-2 text-sm font-semibold text-muted">Scénario</p>
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:mx-0 lg:grid lg:overflow-visible">
          {[...scenarios.filter((x) => !x.hidden), ...(scenario.hidden ? [scenario] : [])].map((s) => (
            <button key={s.id} onClick={() => restart(s)} aria-pressed={scenario.id === s.id}
              className={`relative min-w-[170px] rounded-2xl px-4 py-3 text-left transition-colors lg:min-w-0 ${scenario.id === s.id ? 'text-fg' : 'text-muted hover:text-fg'}`}>
              {scenario.id === s.id && <motion.span layoutId="scenario-pill" transition={spring} className="glass absolute inset-0 rounded-2xl !border-emerald-500/40" />}
              <span className="relative block text-sm font-bold">{s.label}</span>
              <span className="relative block text-xs text-muted">{s.fr}</span>
            </button>
          ))}
        </div>
        <div className="mt-4 hidden rounded-2xl bg-line/5 p-4 text-[13px] text-muted lg:block">
          Le coach adapte son {lname} à votre niveau (<b className="text-fg">{level}</b>), corrige chaque phrase avec une explication en français et vous propose des réponses si vous bloquez. Vous pouvez aussi écrire en français : il vous donnera la version {L.adj}.
        </div>
      </div>

      <div className="glass flex h-[min(600px,calc(100dvh-200px))] min-h-[440px] flex-col overflow-hidden rounded-3xl lg:h-[560px]">
        <div className="flex items-center justify-between gap-2 border-b border-line/10 px-3 py-3 sm:px-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="relative flex h-11 w-11 items-end justify-center overflow-hidden rounded-xl bg-gradient-to-br from-indigo-500/30 to-cyan-500/30">
              <Mascot mood={busy ? 'think' : saying ? 'cheer' : 'listen'} className="h-12 w-11 translate-y-1" title="Flo, votre coach" />
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-bg bg-emerald-400" />
            </span>
            <div className="min-w-0"><p className="text-sm font-bold">Flo · coach IA</p><p className="text-xs leading-snug text-muted">{scenario.fr} · niveau {level}</p></div>
          </div>
          <div className="flex shrink-0 items-center">
          <button type="button" onClick={toggleVoice} aria-pressed={autoVoice} aria-label={autoVoice ? 'Couper la lecture automatique des réponses' : 'Activer la lecture automatique des réponses'} title={realVoice ? 'Voix de Flo' : 'Lecture des réponses'}
            className={`inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl ${autoVoice ? 'text-indigo-500' : 'text-muted'} hover:bg-line/5`}>{autoVoice ? <Volume2 size={18} /> : <VolumeX size={18} />}</button>
          <button onClick={() => restart()} aria-label="Recommencer la conversation" title="Recommencer" className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold text-muted hover:bg-line/5 hover:text-fg"><RotateCcw size={16} /><span className="hidden sm:inline">Recommencer</span></button>
          </div>
        </div>

        <div ref={scroller} className="flex flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-3 sm:p-4" aria-live="polite">
          {msgs.map((m, i) => <Bubble key={i} m={m} accent={accent} speaking={m.role === 'ai' && saying === m.text} onSay={say} />)}
          <AnimatePresence>
            {busy && (
              <motion.div key="typing" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-1.5 self-start rounded-2xl border border-line/10 bg-bg/60 px-4 py-3">
                {[0, 1, 2].map((d) => <motion.span key={d} className="h-2 w-2 rounded-full bg-emerald-500" animate={{ y: [0, -5, 0], opacity: [.4, 1, .4] }} transition={{ duration: .7, repeat: Infinity, delay: d * .14 }} />)}
              </motion.div>
            )}
          </AnimatePresence>
          {error && <p className="self-center rounded-xl bg-rose-500/10 px-3 py-2 text-sm text-rose-600 dark:text-rose-400">{error}</p>}
        </div>

        <AnimatePresence>
          {suggestions.length > 0 && !busy && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-wrap gap-2 px-4 pb-2">
              <span className="inline-flex items-center gap-1 text-xs text-muted"><Wand2 size={12} />Idées :</span>
              {suggestions.map((s) => (
                <button key={s} onClick={() => setInput(s)} className="rounded-full border border-line/10 bg-line/5 px-3 py-1.5 text-left text-xs font-medium hover:border-indigo-400/60 hover:bg-indigo-500/10">{s}</button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={(e) => { e.preventDefault(); send() }} className="flex items-end gap-2 border-t border-line/10 p-2.5 sm:p-3">
          {dict && (
            <motion.button type="button" onClick={toggleMic} whileTap={{ scale: .9 }} aria-label={listening ? 'Arrêter la dictée' : `Parler en ${lname}`} aria-pressed={listening}
              className={`relative flex h-12 w-11 shrink-0 items-center justify-center rounded-2xl transition-colors sm:w-12 ${listening ? 'bg-rose-500 text-white' : 'bg-line/5 text-muted hover:text-fg'}`}>
              {listening && <motion.span className="absolute inset-0 rounded-2xl border-2 border-rose-400" animate={{ scale: [1, 1.25], opacity: [.8, 0] }} transition={{ duration: 1, repeat: Infinity }} />}
              {listening ? <MicOff size={19} /> : <Mic size={19} />}
            </motion.button>
          )}
          <div className="relative flex-1">
            <label htmlFor="coach-input" className="sr-only">Votre message en {lname}</label>
            <textarea id="coach-input" rows={1} value={listening && partial ? `${input} ${partial}`.trim() : input} onChange={(e) => { setInput(e.target.value); e.target.style.height = 'auto'; e.target.style.height = `${Math.min(e.target.scrollHeight, 128)}px` }}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
              placeholder={listening ? 'J’écoute…' : sample === undefined ? 'Connexion…' : `En ${lname}…`}
              className="block max-h-32 min-h-[48px] w-full resize-none rounded-2xl border border-line/10 bg-bg/60 px-3 py-3 sm:px-4 text-[16px] leading-6 outline-none placeholder:text-muted focus:border-indigo-400" />
          </div>
          <motion.button ref={sendRef} type="submit" disabled={busy || !input.trim() || !sample} whileTap={{ scale: .9 }} whileHover={{ scale: 1.05 }} aria-label="Envoyer"
            className="flex h-12 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500 sm:w-12 text-white shadow-lg disabled:opacity-40">
            <Send size={18} />
          </motion.button>
        </form>
      </div>
      <p className="text-xs text-muted lg:col-start-2">Astuce : vous pouvez aussi écrire en français si vous bloquez, Flo vous donnera la version {L.adj}. <Sparkles size={12} className="mr-1 inline text-indigo-400" />Réponses générées par Claude (Anthropic) : elles peuvent contenir des erreurs. Vos messages servent uniquement à produire la réponse et ne sont pas conservés par LinguaFlow.</p>
    </div>
  )
}
