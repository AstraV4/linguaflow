import { motion, AnimatePresence } from 'framer-motion'
import { Clock, Target, Volume2, Check, Lock, Sparkles, ArrowRight, Map, Trophy, Compass } from 'lucide-react'
import { useContent, useLang } from '../lib/useContent.js'
import { SectionHead, Button, Tilt, spring, staggerParent, staggerChild } from './ui.jsx'
import { useApp, scrollToId } from '../lib/store.jsx'
import { speak } from '../lib/speech.js'

export default function Levels() {
  const { level, setLevel, detected, openPlacement } = useApp()
  const { LEVELS, LEVEL_IDS } = useContent()
  const Lg = useLang()
  const L = LEVELS.find((l) => l.id === level) || LEVELS[0]
  const idx = LEVEL_IDS.indexOf(level)
  const dIdx = detected ? LEVEL_IDS.indexOf(detected) : -1

  const status = (i) => (dIdx < 0 ? 'open' : i < dIdx ? 'done' : i === dIdx ? 'current' : 'locked')

  return (
    <section id="parcours" className="relative py-24 sm:py-32">
      <div className="wrap">
        <SectionHead icon={Map} eyebrow={`Parcours ${LEVEL_IDS[0]} → ${LEVEL_IDS.at(-1)}`} title={<>Un chemin clair, <span className="grad-text">du premier mot à la maîtrise</span></>}
          sub="Chaque niveau suit les descripteurs officiels du Cadre européen commun de référence (CECR, Volume complémentaire 2020). Sélectionnez un niveau pour voir ce que vous saurez faire." />

        <AnimatePresence>
          {detected ? (
            <motion.div key="unlocked" initial={{ opacity: 0, y: -10, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }}
              className="mx-auto mb-8 flex max-w-xl items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm">
              <Trophy size={18} className="shrink-0 text-emerald-500" />
              <span>Test de placement : niveau <b>{detected}</b> détecté. Les niveaux inférieurs sont validés, votre section <b>{detected}</b> est débloquée.</span>
            </motion.div>
          ) : (
            <motion.div key="cta" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mb-8 flex justify-center">
              <button onClick={openPlacement} className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/20">
                <Compass size={16} /> Pas sûr de votre niveau ? Test de placement en 5 questions
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {Lg.levelsNote && <p className="mb-3 text-center text-sm text-muted">{Lg.flag} {Lg.levelsNote}</p>}
        {/* Onglets avec indicateur coulissant */}
        <div className="no-scrollbar -mx-4 overflow-x-auto px-4 pb-2">
          <div role="tablist" aria-label="Niveaux" className="glass mx-auto flex w-max gap-1 rounded-2xl p-1.5">
            {LEVELS.map((l, i) => {
              const st = status(i), on = l.id === level
              return (
                <button key={l.id} role="tab" aria-selected={on} onClick={() => setLevel(l.id)}
                  className={`relative flex min-h-[52px] items-center gap-2 rounded-xl px-2.5 py-2 text-left transition-colors min-[380px]:px-3.5 sm:px-5 ${on ? 'text-white' : 'text-muted hover:text-fg'}`}>
                  {on && <motion.span layoutId="level-pill" transition={spring} className="absolute inset-0 rounded-xl shadow-lg" style={{ background: `linear-gradient(135deg, ${l.color}, #6366F1)` }} />}
                  <span className="relative font-display text-lg font-extrabold">{l.id}</span>
                  <span className="relative hidden text-sm font-medium md:inline">{l.name}</span>
                  {st === 'done' && <Check size={14} className={`relative ${on ? '' : 'text-emerald-500'}`} />}
                  {st === 'current' && <span className="relative h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#10B981]" />}
                  {st === 'locked' && <Lock size={13} className="relative opacity-60" />}
                </button>
              )
            })}
          </div>
        </div>

        {/* Escalier de progression */}
        <div className="mx-auto mt-8 flex h-16 max-w-3xl items-end gap-2" aria-hidden>
          {LEVELS.map((l, i) => (
            <motion.button key={l.id} tabIndex={-1} onClick={() => setLevel(l.id)} className="relative flex-1 overflow-hidden rounded-t-lg bg-line/[0.06]" style={{ height: `${28 + i * 14}%` }}>
              <motion.div className="absolute inset-0 origin-bottom" initial={false} animate={{ scaleY: i <= idx ? 1 : 0 }} transition={{ ...spring, delay: Math.abs(i - idx) * .04 }}
                style={{ background: `linear-gradient(to top, ${l.color}, ${l.color}55)` }} />
            </motion.button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={L.id} initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -16, filter: 'blur(8px)' }}
            transition={{ duration: .45, ease: [.16, 1, .3, 1] }} className="mt-6 grid gap-4 lg:grid-cols-[1.25fr_1fr]">
            <Tilt max={4} className="glass h-full overflow-hidden rounded-3xl">
              <div className="relative p-6 sm:p-8">
                <div aria-hidden className="absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-30 blur-3xl" style={{ background: L.color }} />
                <div className="relative flex flex-wrap items-center gap-3">
                  <span className="font-display text-6xl font-extrabold" style={{ color: L.color }}>{L.id}</span>
                  <div>
                    <p className="font-display text-2xl font-bold">{L.name}</p>
                    <p className="text-sm text-muted">{L.tag}</p>
                  </div>
                  {status(idx) === 'current' && <span className="chip ml-auto bg-emerald-500/15 text-emerald-500"><Sparkles size={12} />Votre niveau</span>}
                  {status(idx) === 'locked' && <span className="chip ml-auto bg-line/10 text-muted"><Lock size={12} />Prochain objectif</span>}
                  {status(idx) === 'done' && <span className="chip ml-auto bg-emerald-500/15 text-emerald-500"><Check size={12} />Validé</span>}
                </div>

                <p className="relative mt-5 flex gap-3 text-[16px] leading-relaxed"><Target size={20} className="mt-0.5 shrink-0 text-cyan-500" />{L.goal}</p>

                {L.hours && <div className="relative mt-5 flex flex-wrap gap-3 text-sm">
                  <span className="inline-flex items-center gap-2 rounded-xl bg-line/5 px-3 py-2"><Clock size={15} className="text-indigo-400" />{L.hours} d’apprentissage guidé cumulé</span>
                  <span className="inline-flex items-center gap-2 rounded-xl bg-line/5 px-3 py-2">{L.weeks}</span>
                </div>}

                <div className="relative mt-6 rounded-2xl border border-line/10 bg-bg/40 p-5">
                  <p className="text-xs font-semibold text-muted">Phrase clé du niveau</p>
                  <div className="mt-2 flex items-start gap-3">
                    <motion.button whileTap={{ scale: .9 }} onClick={() => speak(L.phrase.en, { rate: .95 })} aria-label="Écouter la phrase"
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white" style={{ background: L.color }}>
                      <Volume2 size={18} />
                    </motion.button>
                    <div>
                      <p className="font-display text-lg font-semibold leading-snug">“{L.phrase.en}”</p>
                      <p className="mt-1 text-sm text-muted">{L.phrase.fr}</p>
                    </div>
                  </div>
                </div>
              </div>
            </Tilt>

            <div className="grid gap-4">
              <div className="glass rounded-3xl p-6">
                <p className="font-display text-lg font-bold">Compétences débloquées</p>
                <motion.ul variants={staggerParent} initial="hidden" animate="show" className="mt-4 grid gap-2.5">
                  {L.can.map((c) => (
                    <motion.li key={c} variants={staggerChild} className="flex items-start gap-3 text-[15px]">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500"><Check size={13} /></span>{c}
                    </motion.li>
                  ))}
                </motion.ul>
              </div>
              <div className="glass rounded-3xl p-6">
                <p className="font-display text-lg font-bold">Points de grammaire</p>
                <motion.div variants={staggerParent} initial="hidden" animate="show" className="mt-4 flex flex-wrap gap-2">
                  {L.grammar.map((g) => <motion.span key={g} variants={staggerChild} className="rounded-xl border border-line/10 bg-line/5 px-3 py-1.5 text-sm">{g}</motion.span>)}
                </motion.div>
                <Button className="mt-5 w-full" onClick={() => scrollToId('labo')}>S’entraîner au niveau {L.id} <ArrowRight size={16} /></Button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}
