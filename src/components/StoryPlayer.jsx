// Histoire courte du parcours : lecture phrase par phrase avec l'audio, traduction à la demande,
// puis questions de compréhension (écran de séance). Histoires originales LinguaFlow.
import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { X, Volume2, Languages, ArrowDown, BookOpen } from 'lucide-react'
import Mascot from './Mascot.jsx'
import SessionPlayer from './SessionPlayer.jsx'
import { useApp } from '../lib/store.jsx'
import { speak, stopSpeaking } from '../lib/speech.js'

export default function StoryPlayer({ story, onFinish, onClose }) {
  const { lang } = useApp()
  const accent = lang === 'es' ? 'ES' : 'US'
  const [shown, setShown] = useState(1)
  const [fr, setFr] = useState(() => new Set())
  const [quiz, setQuiz] = useState(false)
  const end = useRef(null)
  useEffect(() => {
    const els = [document.documentElement, document.body]
    const prev = els.map((e) => e.style.overflow)
    els.forEach((e) => { e.style.overflow = 'hidden' })
    return () => { els.forEach((e, k) => { e.style.overflow = prev[k] }); stopSpeaking() }
  }, [])
  // Chaque nouvelle phrase est lue automatiquement.
  useEffect(() => {
    const t = setTimeout(() => speak(story.lines[shown - 1][0], { accent }), 250)
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
    return () => clearTimeout(t)
  }, [shown]) // eslint-disable-line react-hooks/exhaustive-deps

  if (quiz) {
    const exercises = story.questions.map((q, k) => ({ type: 'choice', prompt: q.q, options: q.o, answer: q.o[q.a], key: `${story.id}-q${k}` }))
    return <SessionPlayer title={`Histoire · ${story.title}`} mode="story" exercises={exercises} onFinish={onFinish} onClose={onClose} />
  }
  const last = shown >= story.lines.length
  return (
    <motion.div className="fixed inset-0 z-[90] flex flex-col bg-bg text-fg" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} role="dialog" aria-modal="true" aria-label={`Histoire : ${story.title}`} data-story>
      <div className="pt-safe mx-auto flex w-full max-w-2xl items-center gap-3 px-4 py-3">
        <button type="button" onClick={() => onClose()} aria-label="Quitter l’histoire" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-line/5 hover:text-fg"><X size={24} /></button>
        <div className="h-4 flex-1 overflow-hidden rounded-full bg-line/10"><div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-rose-500 transition-[width]" style={{ width: `${(shown / story.lines.length) * 100}%` }} /></div>
      </div>
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-2xl px-5 pb-8">
          <div className="mb-5 flex items-center gap-3">
            <Mascot mood="listen" className="h-20 w-16 shrink-0" title="Flo" />
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-muted"><BookOpen size={13} className="mr-1 inline" />Histoire</p>
              <p className="font-display text-2xl font-extrabold">{story.icon} {story.title}</p>
            </div>
          </div>
          <div className="grid gap-3">
            {story.lines.slice(0, shown).map(([t, f], k) => (
              <motion.div key={k} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-line/10 bg-line/[0.03] p-3" data-line={k}>
                <div className="flex items-start gap-2">
                  <button type="button" onClick={() => speak(t, { accent })} aria-label="Écouter la phrase" className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500 text-white"><Volume2 size={16} /></button>
                  <p className="flex-1 text-[17px] font-medium leading-relaxed">{t}</p>
                  <button type="button" onClick={() => setFr((s) => { const n = new Set(s); n.has(k) ? n.delete(k) : n.add(k); return n })} aria-pressed={fr.has(k)} aria-label="Afficher la traduction"
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${fr.has(k) ? 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-300' : 'text-muted hover:bg-line/5'}`}><Languages size={16} /></button>
                </div>
                {fr.has(k) && <p className="ml-11 mt-1 text-sm text-muted">{f}</p>}
              </motion.div>
            ))}
            <div ref={end} />
          </div>
        </div>
      </div>
      <div className="pb-safe border-t border-line/10">
        <div className="mx-auto w-full max-w-2xl px-5 py-4">
          <button type="button" data-story-next onClick={() => (last ? setQuiz(true) : setShown(shown + 1))}
            className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 text-base font-extrabold uppercase tracking-wide text-white shadow-[0_5px_0_rgba(49,46,129,.55)] active:translate-y-[3px] active:shadow-none">
            {last ? 'Répondre aux questions' : <><ArrowDown size={18} />Suite</>}
          </button>
        </div>
      </div>
    </motion.div>
  )
}
