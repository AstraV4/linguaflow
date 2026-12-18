import { useState } from 'react'
import { motion } from 'framer-motion'
import { BookOpenCheck, Volume2, X, Check, ArrowRight, Shuffle, ChevronDown } from 'lucide-react'
import { SectionHead, Button } from './ui.jsx'
import Mascot from './Mascot.jsx'
import { useApp, scrollToId } from '../lib/store.jsx'
import { LEVELS } from '../data/content.js'
import { LESSONS, FALSE_FRIENDS, FAQ } from '../data/lessons.js'
import { speak } from '../lib/speech.js'

function Say({ text, label }) {
  return (
    <button type="button" onClick={() => speak(text)} aria-label={label || `Écouter « ${text} »`}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-line/5 text-muted transition-colors hover:bg-indigo-500 hover:text-white">
      <Volume2 size={15} />
    </button>
  )
}

/* ---------- Mini-leçons de grammaire ---------- */
export function Lessons() {
  const { level, setLevel } = useApp()
  const L = LEVELS.find((l) => l.id === level)
  const lessons = LESSONS[level] || []
  const train = () => { window.dispatchEvent(new CustomEvent('lf:mode', { detail: 'quiz' })); scrollToId('labo') }

  return (
    <section id="cours" className="relative py-24 sm:py-32">
      <div className="wrap">
        <SectionHead icon={BookOpenCheck} eyebrow="Cours" title={<>L’essentiel de la grammaire, <span className="grad-text">niveau par niveau</span></>}
          sub="Pour chaque niveau, les points qui comptent vraiment : la règle en français, des exemples à écouter et l’erreur que font presque tous les francophones." />

        <div className="no-scrollbar -mx-4 mb-8 overflow-x-auto px-4">
          <div role="tablist" aria-label="Niveau des leçons" className="mx-auto flex w-max gap-1.5">
            {LEVELS.map((l) => (
              <button key={l.id} role="tab" aria-selected={l.id === level} onClick={() => setLevel(l.id)}
                className={`min-h-[44px] rounded-xl px-4 font-display text-base font-extrabold transition-colors ${l.id === level ? 'text-white shadow-lg' : 'border border-line/10 text-muted hover:text-fg'}`}
                style={l.id === level ? { background: `linear-gradient(135deg, ${l.color}, #6366F1)` } : undefined}>
                {l.id}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
          <aside className="glass flex flex-row items-center gap-4 rounded-3xl p-5 lg:flex-col lg:items-start lg:self-start">
            <Mascot mood="think" className="h-28 w-24 shrink-0 lg:h-40 lg:w-36" title="Flo réfléchit" />
            <div>
              <p className="font-display text-lg font-extrabold">{L.id} · {L.name}</p>
              <p className="mt-1 text-sm text-muted">Lisez la règle, écoutez les exemples à voix haute, puis vérifiez que vous ne faites pas l’erreur signalée.</p>
              <Button onClick={train} className="mt-4 !px-4 !py-2.5 text-sm">S’entraîner au quiz {L.id} <ArrowRight size={15} /></Button>
            </div>
          </aside>

          <div key={level} className="grid gap-4 md:grid-cols-2">
            {lessons.map((x, i) => (
              <motion.article key={x.title} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .06, duration: .4 }}
                className="glass flex flex-col rounded-3xl p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold text-white" style={{ background: `linear-gradient(135deg, ${L.color}, #6366F1)` }}>{i + 1}</span>
                  <h3 className="font-display text-lg font-extrabold leading-tight">{x.title}</h3>
                </div>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{x.rule}</p>
                <ul className="mt-4 grid gap-2">
                  {x.examples.map(([en, fr]) => (
                    <li key={en} className="flex items-start gap-3 rounded-2xl bg-line/[0.04] p-3">
                      <Say text={en} />
                      <div><p className="font-medium">{en}</p><p className="text-sm text-muted">{fr}</p></div>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-4">
                  <div className="grid gap-1.5 rounded-2xl border border-line/10 p-3 text-sm">
                    <p className="flex items-start gap-2"><X size={16} className="mt-0.5 shrink-0 text-rose-500" /><span className="text-muted line-through decoration-rose-500/60">{x.mistake[0]}</span></p>
                    <p className="flex items-start gap-2"><Check size={16} className="mt-0.5 shrink-0 text-emerald-500" /><span className="font-medium">{x.mistake[1]}</span></p>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- Faux amis ---------- */
export function FalseFriends() {
  const [open, setOpen] = useState(() => new Set())
  const [all, setAll] = useState(false)
  const [order, setOrder] = useState(FALSE_FRIENDS)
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
