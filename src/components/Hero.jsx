import { useEffect, useState } from 'react'
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform, useScroll } from 'framer-motion'
import { Sprout, BookOpen, Rocket, Volume2, Flame, Check, ArrowRight, Compass } from 'lucide-react'
import { Button, Magnetic, Tilt, Counter } from './ui.jsx'
import { useApp, scrollToId } from '../lib/store.jsx'
import { COUNTS } from '../data/content.js'
import { speak } from '../lib/speech.js'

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
        <motion.div key={i} animate={o.a} transition={{ duration: o.d, repeat: Infinity, ease: 'easeInOut' }}
          className={`absolute rounded-full opacity-40 blur-[90px] dark:opacity-35 ${o.s} ${o.pos}`} style={{ background: `radial-gradient(circle, ${o.c}, transparent 65%)` }} />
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
      <motion.div animate={{ y: [0, -float, 0] }} transition={{ duration: 5 + delay * 2, repeat: Infinity, ease: 'easeInOut' }}>
        <Tilt max={14} className="glass rounded-2xl">{children}</Tilt>
      </motion.div>
    </motion.div>
  )
}

function HeroVisual() {
  const mx = useMotionValue(0), my = useMotionValue(0)
  const smx = useSpring(mx, { stiffness: 60, damping: 18 }), smy = useSpring(my, { stiffness: 60, damping: 18 })
  useEffect(() => {
    const f = (e) => { mx.set(e.clientX / innerWidth - .5); my.set(e.clientY / innerHeight - .5) }
    window.addEventListener('pointermove', f)
    return () => window.removeEventListener('pointermove', f)
  }, [mx, my])

  return (
    <div className="relative mx-auto h-[440px] w-full max-w-[560px] sm:h-[520px]">
      {/* Anneau central */}
      <motion.div aria-hidden style={{ x: useTransform(smx, (v) => v * -20), y: useTransform(smy, (v) => v * -20) }}
        className="absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 sm:h-[380px] sm:w-[380px]">
        <div className="spin-slow absolute inset-0 rounded-full border border-dashed border-line/15" />
        <div className="absolute inset-8 rounded-full bg-gradient-to-br from-indigo-500/30 via-cyan-500/20 to-emerald-500/30 blur-2xl" />
        <div className="absolute inset-[22%] rounded-full border border-line/10 bg-bg/40 backdrop-blur-md" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="font-display text-6xl font-extrabold grad-text sm:text-7xl">A1→C2</div>
            <div className="mt-1 text-sm text-muted">6 niveaux du CECR</div>
          </div>
        </div>
      </motion.div>

      <FloatCard mx={smx} my={smy} depth={-40} delay={.3} className="left-0 top-2 w-[230px] sm:left-[-4%]">
        <div className="p-4">
          <div className="flex items-center justify-between">
            <span className="chip bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">Idiom · B2</span>
            <button onClick={() => speak('Break the ice')} aria-label="Écouter « break the ice »" className="flex h-9 w-9 items-center justify-center rounded-full bg-line/5 hover:bg-indigo-500 hover:text-white transition-colors"><Volume2 size={16} /></button>
          </div>
          <p className="mt-3 font-display text-xl font-bold">Break the ice</p>
          <p className="text-sm text-muted">Briser la glace</p>
        </div>
      </FloatCard>

      <FloatCard mx={smx} my={smy} depth={50} delay={.5} float={14} className="right-0 top-16 w-[200px] sm:right-[-6%]">
        <div className="p-4">
          <p className="text-xs font-medium text-muted">Phonétique</p>
          <p className="mt-1 font-display text-3xl font-bold">think</p>
          <p className="font-mono text-cyan-500">/θɪŋk/</p>
          <p className="mt-2 text-xs text-muted">Langue entre les dents, pas de « s ».</p>
        </div>
      </FloatCard>

      <FloatCard mx={smx} my={smy} depth={30} delay={.7} className="bottom-10 left-0 w-[250px] sm:left-[-2%]">
        <div className="p-4">
          <p className="text-xs font-medium text-muted">Phrase à trous · B1</p>
          <p className="mt-2 text-[15px]">I <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 font-semibold text-emerald-500">have lived</span> here since 2019.</p>
          <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-emerald-500"><Check size={14} /> Present perfect + since</div>
        </div>
      </FloatCard>

      <FloatCard mx={smx} my={smy} depth={-60} delay={.9} float={8} className="left-[-2%] top-[42%] w-[160px] sm:left-[-6%]">
        <div className="flex items-center gap-3 p-4">
          <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 1.6, repeat: Infinity }} className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-rose-500 text-white">
            <Flame size={22} />
          </motion.div>
          <div><p className="font-display text-2xl font-extrabold leading-none">x5</p><p className="text-xs text-muted">série en cours</p></div>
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
