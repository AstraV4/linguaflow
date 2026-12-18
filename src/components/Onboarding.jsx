import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, ArrowLeft, Check, Compass, Sprout, ListChecks, X, ChevronUp, BookOpen, Layers, Bot, UserCircle2, Sparkles } from 'lucide-react'
import Mascot from './Mascot.jsx'
import { Button, LiquidBar } from './ui.jsx'
import { useApp, scrollToId } from '../lib/store.jsx'
import { GOALS, PACES } from '../lib/profile.js'
import { content } from '../data/index.js'
import { LANGS } from '../lib/lang.js'
import { resetToken } from '../lib/links.js'
import { hasPath } from '../lib/path.js'
import { celebrate } from '../lib/fx.js'
import { floSay } from '../lib/flo.js'

const isApp = () => typeof window !== 'undefined' && !!window.__lfApp
const later = (f, ms = 120) => setTimeout(f, ms)

/** Ouvre la prochaine leçon conseillée (premier cours non validé du niveau). */
export function openNextLesson(level, lessonsDone, lang = 'en') {
  // Anglais : on lance directement la prochaine séance du parcours.
  if (hasPath(lang)) {
    scrollToId('cours')
    if (isApp()) window.dispatchEvent(new CustomEvent('lf:cours-sub', { detail: 'cours' }))
    later(() => window.dispatchEvent(new Event('lf:path-start')), 500)
    return
  }
  const { COURSE } = content(lang)
  const next = (COURSE[level] || []).find((x) => !lessonsDone.includes(x.id)) || (COURSE[level] || [])[0]
  scrollToId('cours')
  if (isApp()) window.dispatchEvent(new CustomEvent('lf:cours-sub', { detail: 'cours' }))
  if (next) later(() => window.dispatchEvent(new CustomEvent('lf:lesson', { detail: next.id })), 300)
}
const openLab = (mode) => { scrollToId('labo'); later(() => window.dispatchEvent(new CustomEvent('lf:mode', { detail: mode }))) }

/* ---------- Écrans de bienvenue ---------- */
function Choice({ on, onClick, children, className = '' }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on}
      className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition-colors ${on ? 'border-indigo-500 bg-indigo-500/15 ring-1 ring-indigo-500' : 'border-line/10 hover:border-indigo-500/50 hover:bg-line/5'} ${className}`}>
      {children}
      {on && <Check size={18} className="ml-auto shrink-0 text-indigo-500" />}
    </button>
  )
}

export function Onboarding() {
  const app = useApp()
  const { account, profile, updateProfile, xp, detected, lessonsDone, setLevel, level, openPlacement, placementOpen, openAccount, lang, setLang } = app
  const { LEVELS } = content(lang)
  const Lg = LANGS[lang]
  const ready = account.status !== 'checking'
  const fresh = xp === 0 && !detected && lessonsDone.length === 0
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const [goal, setGoal] = useState(profile.goal)
  const [minutes, setMinutes] = useState(profile.minutes || 10)
  const waitingTest = useRef(false)
  const dialog = useRef(null)

  // Première visite : on ouvre l'accueil. Un apprenant qui a déjà progressé ne le voit pas.
  // Décision prise une seule fois, à l'arrivée (une fois le compte chargé) : sinon les XP gagnés
  // pendant l'accueil (test de niveau) feraient passer le nouvel apprenant pour un ancien.
  const decided = useRef(false)
  useEffect(() => {
    if (!ready || profile.onboarded || decided.current) return
    decided.current = true
    if (!fresh) { updateProfile({ onboarded: true, tourDone: true, checklistHidden: true }); return }
    if (new URLSearchParams(location.search).has('revision') || resetToken) return
    const t = setTimeout(() => setOpen(true), 500)
    return () => clearTimeout(t)
  }, [ready, profile.onboarded, fresh]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const f = () => { setStep(0); setOpen(true) }; window.addEventListener('lf:onboarding', f); return () => window.removeEventListener('lf:onboarding', f) }, [])
  // Retour du test de niveau : on reprend sur le plan.
  useEffect(() => { if (!placementOpen && waitingTest.current) { waitingTest.current = false; setStep(5); setOpen(true) } }, [placementOpen])
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    setTimeout(() => dialog.current?.querySelector('[data-autofocus]')?.focus(), 60)
    return () => { document.body.style.overflow = prev }
  }, [open, step])

  const finish = (go = true) => {
    updateProfile({ goal, minutes, onboarded: true })
    setOpen(false)
    if (!go) return
    // Dans l'application, la visite des onglets passe d'abord ; la leçon s'ouvre à la fin de la visite.
    if (isApp() && !profile.tourDone) { window.__lfAfterTour = true; return }
    later(() => { floSay('cheer', 'C’est parti ! Voici ta première leçon 🎉'); openNextLesson(level, lessonsDone, lang) }, 250)
  }
  const skip = () => { updateProfile({ goal, minutes, onboarded: true }); setOpen(false) }
  const L = LEVELS.find((l) => l.id === level) || LEVELS[0]
  const pace = PACES.find((x) => x.minutes === minutes)

  const steps = [
    // 0. Bienvenue
    <div key="0" className="text-center">
      <Mascot mood="wave" className="mx-auto h-40 w-36" title="Flo te salue" />
      <h2 id="onb-title" className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">Salut, moi c’est Flo ! 👋</h2>
      <p className="mx-auto mt-2 max-w-sm text-[15px] text-muted">Je vais t’aider à apprendre l’anglais ou l’espagnol, quelques minutes par jour. On prépare ton parcours en 5 petites questions ?</p>
      <ul className="mx-auto mt-4 grid max-w-sm gap-2 text-left text-sm">
        {[['📚', 'Des leçons claires, expliquées en français'], ['🎧', 'De vraies voix et des exercices de prononciation'], ['🤖', 'Un coach IA pour parler sans stress']].map(([i, t]) => (
          <li key={t} className="flex items-center gap-2.5 rounded-xl bg-line/[0.05] px-3 py-2"><span aria-hidden>{i}</span>{t}</li>
        ))}
      </ul>
      <Button data-autofocus className="mt-5 w-full" onClick={() => setStep(1)}>C’est parti <ArrowRight size={17} /></Button>
      {account.status !== 'unavailable' && <button type="button" onClick={() => { skip(); openAccount() }} className="mt-3 min-h-[44px] text-sm font-semibold text-indigo-600 dark:text-indigo-300">J’ai déjà un compte</button>}
    </div>,
    // 1. Langue
    <div key="lang">
      <h2 id="onb-title" className="font-display text-xl font-extrabold sm:text-2xl">Quelle langue veux-tu apprendre ?</h2>
      <p className="mt-1 text-sm text-muted">Tu pourras changer à tout moment ; chaque langue garde sa progression.</p>
      <div className="mt-4 grid gap-2">
        {Object.values(LANGS).map((x, i) => (
          <Choice key={x.id} on={lang === x.id} onClick={() => setLang(x.id)}>
            <span className="text-3xl" aria-hidden>{x.flag}</span>
            <span><span className="block font-semibold" {...(i === 0 ? { 'data-autofocus': true } : {})}>{x.label}</span><span className="block text-xs text-muted">{x.id === 'en' ? 'Du niveau A1 au C2, accent américain ou britannique' : 'Espagnol d’Espagne, du niveau A1 au C2'}</span></span>
          </Choice>
        ))}
      </div>
      <Button className="mt-4 w-full" onClick={() => setStep(2)}>Continuer <ArrowRight size={17} /></Button>
    </div>,
    // 2. Objectif
    <div key="1">
      <h2 id="onb-title" className="font-display text-xl font-extrabold sm:text-2xl">Pourquoi apprends-tu {Lg.the} ?</h2>
      <p className="mt-1 text-sm text-muted">Je te proposerai des leçons et des dialogues adaptés.</p>
      <div className="mt-4 grid gap-2">
        {Object.entries(GOALS).map(([id, g], i) => (
          <Choice key={id} on={goal === id} onClick={() => setGoal(id)}>
            <span className="text-2xl" aria-hidden>{g.icon}</span>
            <span><span className="block font-semibold" {...(i === 0 ? { 'data-autofocus': true } : {})}>{g.label}</span><span className="block text-xs text-muted">{g.hint}</span></span>
          </Choice>
        ))}
      </div>
      <Button className="mt-4 w-full" disabled={!goal} onClick={() => setStep(3)}>Continuer <ArrowRight size={17} /></Button>
    </div>,
    // 3. Rythme
    <div key="2">
      <h2 id="onb-title" className="font-display text-xl font-extrabold sm:text-2xl">Combien de temps par jour ?</h2>
      <p className="mt-1 text-sm text-muted">La régularité compte plus que la durée. Tu pourras changer plus tard.</p>
      <div className="mt-4 grid gap-2">
        {PACES.map((p, i) => (
          <Choice key={p.minutes} on={minutes === p.minutes} onClick={() => setMinutes(p.minutes)}>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 font-display font-extrabold text-white">{p.minutes}′</span>
            <span><span className="block font-semibold" {...(i === 1 ? { 'data-autofocus': true } : {})}>{p.minutes} minutes · {p.label}</span><span className="block text-xs text-muted">Objectif du jour : {p.xp} XP</span></span>
          </Choice>
        ))}
      </div>
      <Button className="mt-4 w-full" onClick={() => setStep(4)}>Continuer <ArrowRight size={17} /></Button>
    </div>,
    // 4. Niveau
    <div key="3">
      <h2 id="onb-title" className="font-display text-xl font-extrabold sm:text-2xl">Quel est ton niveau ?</h2>
      <p className="mt-1 text-sm text-muted">Pas d’inquiétude : on peut toujours changer de niveau ensuite.</p>
      <div className="mt-4 grid gap-2">
        <Choice on={false} onClick={() => { setLevel('A1'); setStep(5) }}>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white"><Sprout size={20} /></span>
          <span><span className="block font-semibold" data-autofocus>Je débute</span><span className="block text-xs text-muted">On commence au niveau A1</span></span>
        </Choice>
        <Choice on={false} onClick={() => { waitingTest.current = true; setOpen(false); openPlacement() }}>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white"><Compass size={20} /></span>
          <span><span className="block font-semibold">Faire le test (1 minute)</span><span className="block text-xs text-muted">5 questions, et je te place au bon niveau</span></span>
        </Choice>
      </div>
      <p className="mt-4 text-sm font-semibold">Ou choisis directement :</p>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {LEVELS.map((l) => (
          <button key={l.id} type="button" onClick={() => { setLevel(l.id); setStep(5) }}
            className="flex min-h-[52px] flex-col items-center justify-center rounded-xl border border-line/10 hover:border-indigo-500/50">
            <span className="font-display font-extrabold">{l.id}</span><span className="text-[11px] text-muted">{l.name}</span>
          </button>
        ))}
      </div>
    </div>,
    // 5. Plan
    <div key="4" className="text-center">
      <Mascot mood="cheer" className="mx-auto h-32 w-28" title="Flo est ravi" />
      <h2 id="onb-title" className="mt-1 font-display text-2xl font-extrabold">Ton parcours est prêt !</h2>
      <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
        <div className="rounded-2xl bg-line/[0.05] p-3"><span className="block text-2xl" aria-hidden>{GOALS[goal]?.icon || '💡'}</span><span className="font-semibold">{GOALS[goal]?.label || 'Objectif'}</span></div>
        <div className="rounded-2xl bg-line/[0.05] p-3"><span className="block font-display text-2xl font-extrabold">{minutes}′</span><span className="font-semibold">par jour</span></div>
        <div className="rounded-2xl bg-line/[0.05] p-3"><span className="block font-display text-2xl font-extrabold">{level}</span><span className="font-semibold">{L?.name}</span></div>
      </div>
      <div className="mt-4 rounded-2xl border border-line/10 p-3 text-left text-sm">
        <p className="font-display font-extrabold">Ta première mission</p>
        <ol className="mt-1.5 grid gap-1 text-muted">
          <li>1. Valider ta première leçon (≈ 3 min)</li>
          <li>2. Maîtriser 5 flashcards</li>
          <li>3. Dire bonjour au coach IA</li>
        </ol>
        <p className="mt-2 text-xs text-muted">Objectif du jour : {pace?.xp} XP. Je te garde cette liste sous la main.</p>
      </div>
      <Button data-autofocus className="mt-4 w-full" onClick={() => finish(true)}>Commencer ma première leçon <ArrowRight size={17} /></Button>
      <button type="button" onClick={() => finish(false)} className="mt-2 min-h-[44px] text-sm font-semibold text-muted hover:text-fg">Explorer par moi-même</button>
    </div>,
  ]

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-[#090D16]/80" aria-hidden />
          <motion.div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="onb-title"
            initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[28px] border border-line/10 bg-bg p-5 pb-[calc(20px+env(safe-area-inset-bottom))] shadow-2xl sm:rounded-[28px] sm:p-6">
            <div className="mb-4 flex items-center gap-3">
              {step > 0 && step < 5 ? (
                <button type="button" onClick={() => setStep(step - 1)} aria-label="Étape précédente" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-line/5"><ArrowLeft size={18} /></button>
              ) : <span className="w-10" />}
              <div className="flex flex-1 gap-1.5" aria-label={`Étape ${step + 1} sur 6`}>
                {[0, 1, 2, 3, 4, 5].map((i) => <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i <= step ? 'bg-gradient-to-r from-indigo-500 to-cyan-500' : 'bg-line/10'}`} />)}
              </div>
              {step < 5 ? (
                <button type="button" onClick={skip} className="min-h-[40px] shrink-0 rounded-xl px-2 text-sm font-semibold text-muted hover:text-fg">Passer</button>
              ) : <span className="w-10" />}
            </div>
            <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .22 }}>
              {steps[step]}
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ---------- « Tes premiers pas » : la liste de départ ---------- */
export function useChecklist() {
  const { profile, lessonsDone, learned, account, detected, level } = useApp()
  const items = [
    { id: 'plan', label: 'Préparer mon parcours', done: profile.onboarded, icon: Sparkles, go: () => window.dispatchEvent(new Event('lf:onboarding')) },
    { id: 'lesson', label: 'Valider ma première leçon', done: lessonsDone.length > 0, icon: BookOpen, go: null },
    { id: 'cards', label: 'Maîtriser 5 flashcards', done: learned >= 5, icon: Layers, go: () => openLab('cards') },
    { id: 'coach', label: 'Dire bonjour au coach IA', done: profile.coachUsed, icon: Bot, go: () => openLab('chat') },
  ]
  if (account.status === 'guest' || account.status === 'user') items.push({ id: 'account', label: 'Sauvegarder ma progression', done: account.status === 'user', icon: UserCircle2, go: 'account' })
  const done = items.filter((x) => x.done).length
  return { items, done, total: items.length, complete: done === items.length, detected, level }
}

export function Checklist({ variant = 'card' }) {
  const { profile, updateProfile, lessonsDone, level, openAccount, lang } = useApp()
  const { items, done, total, complete } = useChecklist()
  const [expanded, setExpanded] = useState(false)
  const celebrated = useRef(complete)
  useEffect(() => {
    if (complete && !celebrated.current && profile.onboarded) { celebrated.current = true; celebrate(); floSay('cheer', 'Premiers pas terminés ! Tu es lancé 🚀') }
  }, [complete, profile.onboarded])
  if (!profile.onboarded || profile.checklistHidden) return null
  const run = (it) => {
    setExpanded(false)
    if (it.go === 'account') openAccount()
    else if (it.id === 'lesson') openNextLesson(level, lessonsDone, lang)
    else it.go?.()
  }
  const list = (
    <ul className="grid gap-1.5">
      {items.map((it) => (
        <li key={it.id}>
          <button type="button" disabled={it.done} onClick={() => run(it)}
            className={`flex min-h-[48px] w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold transition-colors ${it.done ? 'text-muted' : 'bg-line/[0.05] hover:bg-indigo-500/10'}`}>
            <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${it.done ? 'bg-emerald-500 text-white' : 'border border-line/20 text-indigo-500'}`}>{it.done ? <Check size={15} /> : <it.icon size={14} />}</span>
            <span className={`flex-1 ${it.done ? 'line-through decoration-emerald-500/60' : ''}`}>{it.label}</span>
            {!it.done && <ArrowRight size={15} className="shrink-0 text-muted" />}
          </button>
        </li>
      ))}
    </ul>
  )
  const header = (
    <div className="flex items-center gap-3">
      <Mascot mood={complete ? 'cheer' : 'happy'} className="h-12 w-10 shrink-0" title="Flo" />
      <div className="min-w-0 flex-1">
        <p className="font-display font-extrabold leading-tight">{complete ? 'Premiers pas terminés !' : 'Tes premiers pas'}</p>
        <div className="mt-1 flex items-center gap-2"><LiquidBar value={(done / total) * 100} className="h-1.5 flex-1" /><span className="text-xs font-semibold tabular-nums text-muted">{done}/{total}</span></div>
      </div>
    </div>
  )

  if (variant === 'card') {
    return (
      <div className="glass rounded-3xl p-4" data-checklist>
        {header}
        <div className="mt-3">{list}</div>
        {complete && <button type="button" onClick={() => updateProfile({ checklistHidden: true })} className="mt-2 min-h-[40px] w-full text-sm font-semibold text-muted hover:text-fg">Masquer cette liste</button>}
      </div>
    )
  }
  // Variante flottante (site) : une pastille repliée en bas à gauche, qui s'ouvre au toucher.
  return (
    <div className="fixed bottom-[calc(16px+env(safe-area-inset-bottom))] left-4 z-40 w-[min(340px,calc(100vw-32px))]" data-checklist>
      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}
            className="mb-2 rounded-3xl border border-line/10 bg-bg/95 p-4 shadow-2xl">
            <div className="flex items-start gap-2">{header}<button type="button" onClick={() => setExpanded(false)} aria-label="Fermer la liste" className="-mr-1 -mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-line/5"><X size={16} /></button></div>
            <div className="mt-3">{list}</div>
            <button type="button" onClick={() => updateProfile({ checklistHidden: true })} className="mt-2 min-h-[40px] w-full text-sm font-semibold text-muted hover:text-fg">{complete ? 'Masquer cette liste' : 'Ne plus afficher'}</button>
          </motion.div>
        )}
      </AnimatePresence>
      <button type="button" onClick={() => setExpanded((v) => !v)} aria-expanded={expanded}
        className="flex min-h-[48px] items-center gap-2 rounded-full border border-line/10 bg-bg/95 py-1.5 pl-1.5 pr-4 text-sm font-semibold shadow-xl">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 text-white"><ListChecks size={17} /></span>
        Premiers pas <span className="tabular-nums text-muted">{done}/{total}</span>
        <ChevronUp size={15} className={`text-muted transition-transform ${expanded ? '' : 'rotate-180'}`} />
      </button>
    </div>
  )
}

/* ---------- Visite des onglets de l'application ---------- */
const TOUR = [
  ['Accueil', 'Ton tableau de bord : objectif du jour, révisions, mot du jour et la leçon à continuer.'],
  ['Cours', 'Les leçons, la prononciation, les dialogues et les faux amis, niveau par niveau.'],
  ['S’entraîner', 'Flashcards, quiz, prononciation… et moi, ton coach IA, pour parler sans stress.'],
  ['Révision', 'Tes erreurs reviennent ici au bon moment, pour ne plus les refaire.'],
  ['Profil', 'Ton niveau de joueur, tes badges, ton rappel, ton compte et la langue apprise.'],
]
export function AppTour() {
  const { profile, updateProfile, level, lessonsDone, lang } = useApp()
  const [i, setI] = useState(0)
  const [rect, setRect] = useState(null)
  const active = profile.onboarded && !profile.tourDone
  const measure = useMemo(() => () => {
    const btns = document.querySelectorAll('nav[aria-label=Navigation] button')
    const r = btns[i]?.getBoundingClientRect()
    setRect(r ? { left: r.left, top: r.top, width: r.width, height: r.height } : null)
  }, [i])
  useEffect(() => {
    if (!active) return
    const t = setTimeout(measure, 350)
    window.addEventListener('resize', measure)
    return () => { clearTimeout(t); window.removeEventListener('resize', measure) }
  }, [active, measure])
  if (!active || !rect) return null
  const end = () => {
    updateProfile({ tourDone: true })
    if (window.__lfAfterTour) {
      window.__lfAfterTour = false
      later(() => { floSay('cheer', 'C’est parti ! Voici ta première leçon 🎉'); openNextLesson(level, lessonsDone, lang) }, 250)
    }
  }
  const [title, text] = TOUR[i]
  return (
    <div className="fixed inset-0 z-[75]" role="dialog" aria-modal="true" aria-label="Visite de l’application">
      {/* Voile avec une découpe autour de l'onglet présenté */}
      <div className="absolute rounded-2xl ring-[9999px] ring-[#090D16]/75 transition-all duration-300"
        style={{ left: rect.left + 4, top: rect.top + 2, width: rect.width - 8, height: rect.height - 4 }} aria-hidden />
      <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        className="absolute inset-x-4 mx-auto max-w-sm rounded-3xl border border-line/10 bg-bg p-4 shadow-2xl"
        style={{ bottom: `calc(${window.innerHeight - rect.top + 14}px)` }}>
        <div className="flex items-start gap-3">
          <Mascot mood="wave" className="h-14 w-12 shrink-0" title="Flo" />
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{i + 1} / {TOUR.length}</p>
            <p className="font-display text-lg font-extrabold">{title}</p>
            <p className="text-sm text-muted">{text}</p>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <button type="button" onClick={end} className="min-h-[44px] px-2 text-sm font-semibold text-muted hover:text-fg">Passer</button>
          <Button className="!px-5 !py-2.5" onClick={() => (i + 1 < TOUR.length ? setI(i + 1) : end())}>{i + 1 < TOUR.length ? 'Suivant' : 'J’ai compris'} <ArrowRight size={16} /></Button>
        </div>
      </motion.div>
    </div>
  )
}
