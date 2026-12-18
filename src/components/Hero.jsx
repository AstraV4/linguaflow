import { useEffect, useState } from 'react'
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform, useScroll } from 'framer-motion'
import { Sprout, BookOpen, Rocket, Volume2, Flame, Check, ArrowRight, Compass } from 'lucide-react'
import { Button, Magnetic, Tilt, Counter } from './ui.jsx'
import { useApp, scrollToId } from '../lib/store.jsx'
import { COUNTS } from '../data/content.js'
import { speak } from '../lib/speech.js'
import Mascot from './Mascot.jsx'
import { speakFlo } from '../lib/floVoice.js'

const WORDS = [
  { en: 'Speak', fr: 'Parlez-le' },
  { en: 'Think', fr: 'Pensez-le' },
  { en: 'Dream', fr: 'Rêvez-le' },
  { en: 'Live', fr: 'Vivez-le' },
]

const PICKS = [
  { label: 'Je pars de zéro', level: 'A1', icon: Sprout, hint: 'Parcours A1', c: 'text-emerald-500' },
  { label: 'J’ai les bases', level: 'B1', icon: BookOpen, hint: 'Parcours B1', c: 'text-cyan-500' },
  { label: 'Je veux devenir bilingue', level: 'C1', icon: Rocket, hint: 'Parcours C1', c: 'text-indigo-400' },
]

export function Orbs() {
  const orbs = [
    { c: '#6366F1', s: 'h-[46vw] w-[46vw] max-h-[620px] max-w-[620px]', pos: 'left-[-12%] top-[-8%]', a: { x: [0, 80, -30, 0], y: [0, 60, 120, 0] }, d: 22 },
    { c: '#06B6D4', s: 'h-[38vw] w-[38vw] max-h-[520px] max-w-[520px]', pos: 'right-[-8%] top-[8%]', a: { x: [0, -90, 20, 0], y: [0, 90, -20, 0] }, d: 26 },
    { c: '#10B981', s: 'h-[30vw] w-[30vw] max-h-[420px] max-w-[420px]', pos: 'left-[30%] top-[45%]', a: { x: [0, 60, -70, 0], y: [0, -50, 30, 0] }, d: 30 },
  ]
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {orbs.map((o, i) => (
        // Animation CSS (composée par la carte graphique) : pas de calcul à chaque image sur le fil principal.
        <div key={i} className={`orb-drift absolute rounded-full opacity-40 dark:opacity-35 ${o.s} ${o.pos}`}
          style={{ background: `radial-gradient(circle, ${o.c}, transparent 65%)`, animationDuration: `${o.d}s`, animationName: `orb-${i}` }} />
      ))}
      <div className="grid-bg absolute inset-0" />
    </div>
  )
}

function KineticWord() {
  const [i, setI] = useState(0)
  useEffect(() => { const t = setInterval(() => setI((n) => (n + 1) % WORDS.length), 2400); return () => clearInterval(t) }, [])
  const w = WORDS[i]
  return (
    <span className="relative inline-flex flex-col items-start align-top">
      <span className="relative inline-block h-[1.08em] overflow-hidden pr-1">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={w.en} className="grad-text inline-block"
            initial={{ y: '100%', opacity: 0, filter: 'blur(10px)', rotateX: -70 }} animate={{ y: 0, opacity: 1, filter: 'blur(0px)', rotateX: 0 }}
            exit={{ y: '-100%', opacity: 0, filter: 'blur(10px)', rotateX: 70 }} transition={{ duration: .7, ease: [.16, 1, .3, 1] }}>
            {w.en}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="mt-1 inline-flex h-7 items-center overflow-hidden font-sans text-[15px] font-medium tracking-normal text-muted">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={w.fr} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ duration: .35 }}
            className="rounded-full border border-line/10 bg-line/5 px-2.5 py-0.5">
            <span className="mr-1 text-[11px] font-bold text-indigo-400">FR</span>{w.fr}
          </motion.span>
        </AnimatePresence>
      </span>
    </span>
  )
}

function FloatCard({ children, className, depth, mx, my, delay = 0, float = 10 }) {
  const x = useTransform(mx, (v) => v * depth), y = useTransform(my, (v) => v * depth)
  return (
    <motion.div style={{ x, y }} className={`absolute ${className}`}
      initial={{ opacity: 0, scale: .8, y: 40 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, delay, ease: [.16, 1, .3, 1] }}>
      <div className="float-y" style={{ '--float': `-${float}px`, animationDuration: `${5 + delay * 2}s` }}>
        <Tilt max={14} className="glass rounded-2xl">{children}</Tilt>
      </div>
    </motion.div>
  )
}

function HeroVisual() {
  const mx = useMotionValue(0), my = useMotionValue(0)
  const smx = useSpring(mx, { stiffness: 60, damping: 18 }), smy = useSpring(my, { stiffness: 60, damping: 18 })
  const [mood, setMood] = useState('wave')
  const [bubble, setBubble] = useState('Hi, I’m Flo!')
  useEffect(() => {
    const f = (e) => { mx.set(e.clientX / innerWidth - .5); my.set(e.clientY / innerHeight - .5) }
    window.addEventListener('pointermove', f)
    const t = setTimeout(() => setMood('happy'), 4000)
    return () => { window.removeEventListener('pointermove', f); clearTimeout(t) }
  }, [mx, my])

  const LINES = [
    ['Hi, I’m Flo! Let’s learn English together.', 'Salut, moi c’est Flo ! Apprenons l’anglais ensemble.'],
    ['Five minutes a day is all it takes.', 'Cinq minutes par jour suffisent.'],
    ['Practice makes perfect!', 'C’est en forgeant qu’on devient forgeron !'],
  ]
  const [k, setK] = useState(0)
  const talk = () => {
    const [en, fr] = LINES[k % LINES.length]
    setK((n) => n + 1); setMood('cheer'); setBubble(en)
    speakFlo(en, { onEnd: () => setMood('happy') })
    setTimeout(() => setMood((m) => (m === 'cheer' ? 'happy' : m)), 2600)
    setFr(fr)
  }
  const [fr, setFr] = useState('Cliquez sur moi !')

  return (
    <div className="relative mx-auto h-[550px] w-full max-w-[560px] sm:h-[540px]">
      {/* Halo et anneau */}
      {/* Zone centrale (sous la carte du haut et au-dessus de celle du bas sur mobile) : le centrage est fait
          par flex, car les transformations de Framer Motion remplaceraient un translate CSS. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[150px] top-[104px] flex items-center justify-center sm:inset-0">
      <motion.div aria-hidden style={{ x: useTransform(smx, (v) => v * -16), y: useTransform(smy, (v) => v * -16) }}
        className="relative h-[290px] w-[290px] shrink-0 sm:h-[400px] sm:w-[400px]">
        <div className="spin-slow absolute inset-0 rounded-full border border-dashed border-line/15" />
        <div className="absolute inset-6 rounded-full bg-gradient-to-br from-indigo-500/35 via-cyan-500/25 to-emerald-500/30 blur-2xl" />
        <div className="absolute inset-[14%] rounded-full border border-line/10 bg-bg/40 backdrop-blur-md" />
      </motion.div>
      </div>

      {/* Flo */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[150px] top-[104px] z-10 flex items-center justify-center sm:inset-0">
      <motion.div initial={{ opacity: 0, scale: .8, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 120, damping: 14, delay: .3 }}
        className="pointer-events-auto flex flex-col items-center">
        <motion.div key={bubble} initial={{ opacity: 0, y: 8, scale: .9 }} animate={{ opacity: 1, y: 0, scale: 1 }}
          className="relative mb-1 max-w-[220px] rounded-2xl border border-line/15 bg-bg/90 px-3.5 py-2 text-center shadow-lg backdrop-blur-md sm:max-w-[260px]">
          <p className="text-[13px] font-semibold leading-snug sm:text-sm">{bubble}</p>
          <p className="text-[11px] text-muted sm:text-xs">{fr}</p>
          <span aria-hidden className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-line/15 bg-bg" />
        </motion.div>
        <button onClick={talk} aria-label="Faire parler Flo, la mascotte (audio en anglais)" className="rounded-full focus-visible:outline-offset-4">
          <Mascot mood={mood} className="h-[210px] w-[190px] drop-shadow-[0_20px_40px_rgba(99,102,241,.35)] sm:h-[290px] sm:w-[260px]" />
        </button>
        <span className="chip -mt-1 border border-line/10 bg-bg/70 font-semibold backdrop-blur"><span className="grad-text">A1 → C2</span> · 6 niveaux du CECR</span>
      </motion.div>
      </div>

      <FloatCard mx={smx} my={smy} depth={-40} delay={.5} className="left-0 top-0 w-[158px] sm:left-[-6%] sm:top-4 sm:w-[210px]">
        <div className="p-3 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="chip bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">Idiom · B2</span>
            <button onClick={() => speak('Break the ice')} aria-label="Écouter « break the ice »" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-line/5 transition-colors hover:bg-indigo-500 hover:text-white"><Volume2 size={16} /></button>
          </div>
          <p className="mt-2 font-display text-lg font-bold sm:text-xl">Break the ice</p>
          <p className="text-xs text-muted sm:text-sm">Briser la glace</p>
        </div>
      </FloatCard>

      <FloatCard mx={smx} my={smy} depth={50} delay={.7} float={14} className="bottom-0 right-0 w-[150px] sm:bottom-auto sm:right-[-6%] sm:top-24 sm:w-[190px]">
        <div className="p-3 sm:p-4">
          <p className="text-[11px] font-medium text-muted">Prononciation (API)</p>
          <p className="mt-0.5 font-display text-2xl font-bold sm:text-3xl">think</p>
          <p className="font-mono text-cyan-600 dark:text-cyan-400">/θɪŋk/</p>
          <p className="mt-1.5 text-[11px] leading-snug text-muted sm:text-xs">« th » : langue entre les dents, pas de « s ».</p>
        </div>
      </FloatCard>

      <FloatCard mx={smx} my={smy} depth={30} delay={.9} className="bottom-6 left-[-4%] hidden w-[240px] sm:block">
        <div className="p-4">
          <p className="text-xs font-medium text-muted">Phrase à trous · B1</p>
          <p className="mt-2 text-[15px]">I <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 font-semibold text-emerald-600 dark:text-emerald-400">have lived</span> here since 2019.</p>
          <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400"><Check size={14} /> Present perfect + since</div>
        </div>
      </FloatCard>

      <FloatCard mx={smx} my={smy} depth={-60} delay={1.1} float={8} className="bottom-24 right-[-2%] hidden w-[150px] sm:block">
        <div className="flex items-center gap-3 p-4">
          <div className="pulse-soft flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-rose-500 text-white">
            <Flame size={22} />
          </div>
          <div><p className="font-display text-2xl font-extrabold leading-none">5 min</p><p className="text-xs text-muted">par jour</p></div>
        </div>
      </FloatCard>
    </div>
  )
}

export default function Hero() {
  const { setLevel, openPlacement } = useApp()
  const { scrollY } = useScroll()
  const yText = useTransform(scrollY, [0, 600], [0, 120])
  const fade = useTransform(scrollY, [0, 500], [1, 0])

  const pick = (lvl) => { setLevel(lvl); setTimeout(() => scrollToId('parcours'), 60) }

  return (
    <section id="accueil" className="relative overflow-hidden pb-16 pt-28 sm:pt-32 lg:min-h-[100svh]">
      <Orbs />
      <div className="wrap relative grid items-center gap-10 lg:grid-cols-[1.05fr_1fr]">
        <motion.div style={{ y: yText, opacity: fade }}>
          <motion.span initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .2 }} className="eyebrow">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" /></span>
            Conçu pour les francophones · CECR A1 → C2
          </motion.span>

          <h1 className="mt-6 text-[44px] font-extrabold leading-[1.02] sm:text-6xl xl:text-[76px]">
            {"Don't just learn English.".split(' ').map((w, i) => (
              <motion.span key={i} className="mr-[0.25em] inline-block" initial={{ opacity: 0, y: 40, filter: 'blur(12px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: .9, delay: .25 + i * .08, ease: [.16, 1, .3, 1] }}>{w}</motion.span>
            ))}
            <br />
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .7 }} className="inline-flex items-start gap-[0.25em]">
              <KineticWord /><span>it.</span>
            </motion.span>
          </h1>

          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .9, duration: .8 }} className="mt-6 max-w-[540px] text-[17px] leading-relaxed text-muted">
            Des leçons courtes, une vraie prononciation audio, des quiz qui expliquent vos erreurs et une répétition espacée qui ancre le vocabulaire.
            Commencez par un test de 5 questions : on vous place au bon niveau.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.05 }} className="mt-8 flex flex-wrap items-center gap-3">
            <Magnetic><Button onClick={openPlacement} className="!px-6 !py-3.5 text-base"><Compass size={18} />Tester mon niveau en 1 min</Button></Magnetic>
            <Button variant="ghost" onClick={() => scrollToId('labo')}>Essayer la démo <ArrowRight size={16} /></Button>
          </motion.div>

          <motion.div initial="h" animate="s" variants={{ h: {}, s: { transition: { staggerChildren: .08, delayChildren: 1.2 } } }} className="mt-8">
            <p className="mb-3 text-sm font-medium text-muted">Ou choisissez votre point de départ :</p>
            <div className="flex flex-wrap gap-2">
              {PICKS.map((p) => (
                <motion.button key={p.level} variants={{ h: { opacity: 0, y: 12 }, s: { opacity: 1, y: 0 } }} whileHover={{ y: -3 }} whileTap={{ scale: .96 }}
                  onClick={() => pick(p.level)} className="glass group flex min-h-[44px] items-center gap-2.5 rounded-2xl px-4 py-2.5 text-left">
                  <p.icon size={18} className={p.c} />
                  <span className="text-[15px] font-semibold">{p.label}</span>
                  <span className="text-xs text-muted transition-colors group-hover:text-fg">{p.hint}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </motion.div>

        <HeroVisual />
      </div>

      <div className="wrap relative mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { n: 6, s: '', l: 'niveaux CECR, de A1 à C2' },
          { n: COUNTS.flashcards, s: '', l: 'flashcards avec audio et exemples' },
          { n: COUNTS.quiz, s: '', l: 'questions de grammaire commentées' },
          { n: 5, s: ' min', l: 'par jour suffisent pour démarrer' },
        ].map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.3 + i * .08 }} className="glass rounded-2xl p-4">
            <div className="font-display text-3xl font-extrabold"><Counter to={s.n} suffix={s.s} /></div>
            <div className="mt-1 text-sm text-muted">{s.l}</div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
