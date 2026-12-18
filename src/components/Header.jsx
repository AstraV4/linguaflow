import { useEffect, useState } from 'react'
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion'
import { Moon, Sun, Menu, X, Sparkles, Brain } from 'lucide-react'
import { reviewStats } from '../lib/review.js'
import { Logo, Button, Magnetic, spring } from './ui.jsx'
import { useApp, scrollToId } from '../lib/store.jsx'
import { AccountButton } from './Account.jsx'
import { LangToggle } from './LangSwitch.jsx'

export const NAV = [
  { id: 'accueil', label: 'Accueil' },
  { id: 'parcours', label: 'Parcours' },
  { id: 'cours', label: 'Cours' },
  { id: 'labo', label: 'Entraînement' },
  { id: 'progression', label: 'Progression' },
]

function ReviewBadge({ onGo }) {
  const { review } = useApp()
  const due = reviewStats(review).due
  if (!due) return null
  return (
    <button type="button" onClick={() => { onGo(); window.dispatchEvent(new CustomEvent('lf:mode', { detail: 'review' })); scrollToId('labo') }}
      aria-label={`${due} élément${due > 1 ? 's' : ''} à réviser aujourd’hui`} title="Révisions du jour"
      className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-line/10 hover:bg-line/5">
      <Brain size={19} />
      <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[11px] font-bold text-white">{due > 99 ? '99+' : due}</span>
    </button>
  )
}

export function ThemeToggle() {
  const { theme, toggleTheme } = useApp()
  const dark = theme === 'dark'
  return (
    <button onClick={toggleTheme} aria-label={dark ? 'Passer en mode clair' : 'Passer en mode sombre'}
      className="relative flex h-11 w-11 items-center rounded-full border border-line/10 bg-line/5 p-1 min-[400px]:w-[76px]">
      <motion.span layout transition={spring}
        className={`flex h-9 w-9 items-center justify-center rounded-full shadow-lg ${dark ? 'ml-auto bg-indigo-500 text-white' : 'bg-amber-400 text-white'}`}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={theme} initial={{ rotate: -90, scale: 0, opacity: 0 }} animate={{ rotate: 0, scale: 1, opacity: 1 }} exit={{ rotate: 90, scale: 0, opacity: 0 }} transition={{ duration: .25 }}>
            {dark ? <Moon size={17} /> : <Sun size={17} />}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </button>
  )
}

export default function Header() {
  const [active, setActive] = useState('accueil')
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { openPlacement } = useApp()
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 25 })

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true })
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
    NAV.forEach((n) => { const el = document.getElementById(n.id); el && io.observe(el) })
    return () => { window.removeEventListener('scroll', onScroll); io.disconnect() }
  }, [])

  const go = (id) => { setOpen(false); scrollToId(id) }

  return (
    <motion.header initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: .8, ease: [.16, 1, .3, 1] }}
      className="fixed inset-x-0 top-0 z-50 px-3 pt-3">
      <div className={`wrap relative flex h-16 items-center gap-3 rounded-2xl transition-all duration-500 ${scrolled ? 'glass' : 'border border-transparent'}`}>
        <button onClick={() => go('accueil')} className="flex items-center gap-2.5" aria-label="LinguaFlow, retour à l’accueil">
          <Logo />
          <span className="font-display text-lg font-extrabold tracking-tight">Lingua<span className="grad-text">Flow</span></span>
        </button>

        <nav className="mx-auto hidden items-center gap-1 lg:flex" aria-label="Navigation principale">
          {NAV.map((n) => (
            <button key={n.id} onClick={() => go(n.id)} className={`relative whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${active === n.id ? 'text-fg' : 'text-muted hover:text-fg'}`}>
              {active === n.id && <motion.span layoutId="nav-pill" transition={spring} className="absolute inset-0 -z-0 rounded-xl bg-line/[0.07] ring-1 ring-line/10" />}
              <span className="relative">{n.label}</span>
            </button>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <ReviewBadge onGo={() => setOpen(false)} />
          <LangToggle />
          <ThemeToggle />
          <AccountButton className="hidden sm:flex" />
          <Magnetic className="hidden sm:inline-flex">
            <Button onClick={openPlacement} className="whitespace-nowrap !px-4 !py-2.5 text-sm"><Sparkles size={16} />Commencer gratuitement</Button>
          </Magnetic>
          <button onClick={() => setOpen((o) => !o)} className="flex h-11 w-11 items-center justify-center rounded-xl border border-line/10 lg:hidden" aria-label="Menu" aria-expanded={open}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <motion.div style={{ scaleX: progress }} className="absolute inset-x-4 -bottom-px h-[2px] origin-left rounded-full bg-gradient-to-r from-indigo-500 via-cyan-500 to-emerald-500" />
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav initial={{ opacity: 0, y: -12, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -12, scale: .98 }}
            transition={{ duration: .25 }} className="glass wrap mt-2 rounded-2xl !px-3 py-3 lg:hidden !bg-bg/90">
            {NAV.map((n, i) => (
              <motion.button key={n.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * .04 }}
                onClick={() => go(n.id)} className={`flex w-full rounded-xl px-4 py-3 text-left text-[16px] font-medium ${active === n.id ? 'bg-line/[0.07] text-fg' : 'text-muted'}`}>
                {n.label}
              </motion.button>
            ))}
            <Button onClick={() => { setOpen(false); openPlacement() }} className="mt-2 w-full"><Sparkles size={16} />Commencer gratuitement</Button>
            <AccountButton full onClick={() => setOpen(false)} className="mt-2 sm:hidden" />
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
