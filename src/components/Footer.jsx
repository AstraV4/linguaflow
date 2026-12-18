import { motion } from 'framer-motion'
import { ArrowRight, Compass, Heart } from 'lucide-react'
import { Logo, Button, Magnetic, Reveal } from './ui.jsx'
import { useApp, scrollToId } from '../lib/store.jsx'
import { NAV, ThemeToggle } from './Header.jsx'
import Mascot from './Mascot.jsx'
import { useLang } from '../lib/useContent.js'

const IDIOMS = ['Break the ice', 'Piece of cake', 'Hit the books', 'Under the weather', 'Once in a blue moon', 'Spill the beans', 'The ball is in your court', 'Better late than never', 'Bite the bullet', 'Call it a day']

export function Marquee() {
  const row = [...IDIOMS, ...IDIOMS]
  return (
    <div className="relative overflow-hidden border-y border-line/10 py-5" aria-hidden>
      <div className="marquee flex w-max gap-10 whitespace-nowrap font-display text-2xl font-bold text-muted/60 sm:text-3xl">
        {row.map((t, i) => <span key={i} className="flex items-center gap-10">{t}<span className="h-2 w-2 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500" /></span>)}
      </div>
    </div>
  )
}

export default function Footer() {
  const L = useLang()
  const { openPlacement } = useApp()
  return (
    <footer className="relative mt-12 overflow-hidden">
      <div className="wrap">
        <Reveal>
          <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-indigo-600 via-indigo-500 to-cyan-500 p-8 text-white sm:p-14">
            <div aria-hidden style={{ animation: 'spin 40s linear infinite' }} className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/20" />
            <div aria-hidden style={{ animation: 'spin 60s linear infinite reverse' }} className="absolute -right-16 -top-16 h-64 w-64 rounded-full border border-dashed border-white/25" />
            <div aria-hidden className="absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-emerald-400/40 blur-3xl" />
            <Mascot mood="wave" className="pointer-events-none absolute -bottom-4 right-4 hidden h-64 w-56 drop-shadow-2xl md:block lg:right-16 lg:h-72 lg:w-64" title="Flo vous salue" />
            <div className="relative max-w-2xl">
              <h2 className="text-[34px] font-extrabold leading-[1.05] sm:text-5xl">{L.id === 'es' ? 'Tu aventura en español empieza hoy.' : 'Your English journey starts today.'}</h2>
              <p className="mt-3 text-[17px] text-white/80">Votre aventure en {L.label.toLowerCase()} commence aujourd’hui. Une minute pour connaître votre niveau, cinq minutes par jour pour progresser.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Magnetic><motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: .96 }} onClick={openPlacement} className="shine inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-white px-6 font-semibold text-indigo-600 shadow-xl"><Compass size={18} />Commencer gratuitement</motion.button></Magnetic>
                <button onClick={() => scrollToId('labo')} className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-white/30 px-6 font-semibold hover:bg-white/10">Voir la démo <ArrowRight size={16} /></button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      <div className="mt-16"><Marquee /></div>

      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5"><Logo /><span className="font-display text-lg font-extrabold">Lingua<span className="grad-text">Flow</span></span></div>
          <p className="mt-4 max-w-xs text-[15px] text-muted">L’anglais du A1 au C2 et l’espagnol du A1 au B1, pensés pour les francophones. Court, beau, efficace.</p>
          <div className="mt-5"><ThemeToggle /></div>
        </div>
        <div>
          <p className="font-display font-bold">Naviguer</p>
          <ul className="mt-4 grid gap-2.5 text-[15px] text-muted">{NAV.map((n) => <li key={n.id}><button onClick={() => scrollToId(n.id)} className="hover:text-fg">{n.label}</button></li>)}</ul>
        </div>
        <div>
          <p className="font-display font-bold">Apprendre</p>
          <ul className="mt-4 grid gap-2.5 text-[15px] text-muted">
            <li><button onClick={openPlacement} className="hover:text-fg">Test de placement</button></li>
            <li><button onClick={() => scrollToId('labo')} className="hover:text-fg">Flashcards 3D</button></li>
            <li><button onClick={() => scrollToId('labo')} className="hover:text-fg">Quiz de grammaire</button></li>
            <li><button onClick={() => scrollToId('labo')} className="hover:text-fg">Atelier prononciation</button></li>
          </ul>
        </div>
        <div>
          <p className="font-display font-bold">Références</p>
          <ul className="mt-4 grid gap-2.5 text-[15px] text-muted">
            <li><a className="hover:text-fg" href="https://www.coe.int/fr/web/common-european-framework-reference-languages">CECR, Conseil de l’Europe</a></li>
            <li><a className="hover:text-fg" href="https://dictionary.cambridge.org/fr/">Cambridge Dictionary</a></li>
            <li><a className="hover:text-fg" href="https://www.oxfordlearnersdictionaries.com/">Oxford Learner’s Dictionaries</a></li>
          </ul>
        </div>
      </div>
      <div className="wrap flex flex-col gap-3 border-t border-line/10 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} LinguaFlow · Apprendre l’anglais et l’espagnol</p>
        <p className="inline-flex items-center gap-1.5">Fait avec <Heart size={14} className="text-rose-500" /> pour les francophones qui veulent parler anglais et espagnol</p>
      </div>
    </footer>
  )
}
