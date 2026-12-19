import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Home, BookOpen, Dumbbell, Brain, User, Flame, Volume2, ArrowRight, Layers, ListChecks, Mic2, Bot, Compass, ChevronRight, Moon, Sun, UserCircle2, Target, Headphones, MessagesSquare, Languages } from 'lucide-react'
import Mascot from './Mascot.jsx'
import { Logo, LiquidBar } from './ui.jsx'
import Lab from './Lab.jsx'
import Review from './Review.jsx'
import Dashboard from './Dashboard.jsx'
import Reminder from './Reminder.jsx'
import { Lessons, FalseFriends, Faq } from './Lessons.jsx'
import Pronunciation from './Pronunciation.jsx'
import Dialogues from './Dialogues.jsx'
import { playerLevel } from '../lib/badges.js'
import { PlayerCard, BadgeGrid } from './Badges.jsx'
import { Checklist, AppTour } from './Onboarding.jsx'
import { useApp } from '../lib/store.jsx'
import { reviewStats } from '../lib/review.js'
import { dayKey, lastWeek, streakOf } from '../lib/days.js'
import { speak } from '../lib/speech.js'
import { useContent, useLang } from '../lib/useContent.js'
import { LangToggle, useSwitchLang } from './LangSwitch.jsx'
import { FriendsAppSection } from './Friends.jsx'
import Quests from './Quests.jsx'
import ProfileEditor, { ProfileHeader } from './ProfileEditor.jsx'
import { openFriends } from '../lib/links.js'
import { trackSection } from '../lib/analytics.js'
import { hasPath, nextSession, unlockedLevel, levelState } from '../lib/path.js'
import { LANGS } from '../lib/lang.js'

const TABS = [
  { id: 'home', label: 'Accueil', icon: Home },
  { id: 'cours', label: 'Cours', icon: BookOpen },
  { id: 'train', label: 'S’entraîner', icon: Dumbbell },
  { id: 'review', label: 'Révision', icon: Brain },
  { id: 'profile', label: 'Profil', icon: User },
]
// Sections du site → onglet de l'application.
const SECTION_TAB = { accueil: 'home', parcours: 'cours', cours: 'cours', 'faux-amis': 'cours', prononciation: 'cours', dialogues: 'cours', labo: 'train', methode: 'home', progression: 'profile', rappel: 'profile', faq: 'profile', amis: 'profile' }

function useStats() {
  const { days, review, xp, level, lessonsDone } = useApp()
  const today = days?.[dayKey()] || 0
  return { today, streak: streakOf(days), due: reviewStats(review).due, xp, level, lessonsDone, week: lastWeek(days) }
}

/* ---------- Flo, en haut de chaque écran ---------- */
function FloHello({ mood = 'happy', title, text, children }) {
  return (
    <div className="glass relative mb-4 flex items-center gap-3 overflow-hidden rounded-3xl p-4">
      <div aria-hidden className="absolute -left-10 -top-10 h-32 w-32 rounded-full bg-indigo-500/25 blur-2xl" />
      <Mascot mood={mood} className="relative h-[84px] w-[74px] shrink-0" title="Flo" />
      <div className="relative min-w-0 flex-1">
        <p className="font-display text-[19px] font-extrabold leading-tight">{title}</p>
        {text && <p className="mt-1 text-[14px] leading-snug text-muted">{text}</p>}
        {children}
      </div>
    </div>
  )
}

/* ---------- Barre du haut : Flo vous suit partout et réagit ---------- */
function TopBar({ tab, onTab }) {
  const { today, streak, due } = useStats()
  const { dailyGoal: GOAL } = useApp()
  const [say, setSay] = useState(null)
  const timer = useRef(null)
  useEffect(() => {
    const f = (e) => {
      clearTimeout(timer.current)
      setSay({ ...e.detail, k: Date.now() })
      timer.current = setTimeout(() => setSay(null), 2600)
    }
    window.addEventListener('lf:flo', f)
    return () => { window.removeEventListener('lf:flo', f); clearTimeout(timer.current) }
  }, [])
  const tap = () => setSay({ mood: 'wave', k: Date.now(), text: due ? `${due} révision${due > 1 ? 's' : ''} t’attend${due > 1 ? 'ent' : ''} !` : today >= GOAL ? 'Objectif du jour atteint, bravo !' : `Encore ${GOAL - today} XP pour l’objectif du jour.` })
  const title = TABS.find((t) => t.id === tab)?.label

  return (
    <header className="pt-safe fixed inset-x-0 top-0 z-40 border-b border-line/10 bg-bg/95">
      <div className="mx-auto flex h-14 max-w-xl items-center gap-2 px-4">
        <button type="button" onClick={tap} aria-label="Flo, ta mascotte : touche-la pour un conseil" className="relative -my-2 h-12 w-11 shrink-0">
          <Mascot mood={say?.mood || 'happy'} className="h-12 w-11" title="Flo" />
        </button>
        <p className="flex-1 truncate font-display text-lg font-extrabold">{tab === 'home' ? <>Lingua<span className="grad-text">Flow</span></> : title}</p>
        <LangToggle className="!h-10 !w-10 !px-0" />
        <span className={`chip h-8 !px-2.5 text-[13px] ${streak > 0 || today > 0 ? 'bg-gradient-to-r from-amber-400 to-rose-500 text-white' : 'bg-line/5 text-muted'}`} title="Série de jours">
          <Flame size={14} />{streak}
        </span>
        <span className="chip h-8 bg-indigo-500/15 !px-2.5 text-[13px] text-indigo-600 max-[359px]:hidden dark:text-indigo-300" title="XP aujourd’hui"><Target size={14} />{Math.min(today, 999)}</span>
      </div>
      <AnimatePresence>
        {say?.text && (
          <motion.div key={say.k} initial={{ opacity: 0, y: -6, scale: .95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6 }}
            role="status" className="absolute left-3 top-full mt-2 max-w-[80vw] rounded-2xl border border-line/15 bg-bg/95 px-3.5 py-2 text-sm font-semibold shadow-xl backdrop-blur"
            onClick={() => { setSay(null); if (say.mood === 'wave' && due) onTab('review') }}>
            <span aria-hidden className="absolute -top-1.5 left-5 h-3 w-3 rotate-45 border-l border-t border-line/15 bg-bg" />
            {say.text}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

/* ---------- Barre d'onglets ---------- */
function TabBar({ tab, onTab, due }) {
  return (
    <nav aria-label="Navigation" className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-line/10 bg-bg/95">
      <div className="mx-auto grid max-w-xl grid-cols-5">
        {TABS.map((t) => {
          const on = tab === t.id
          return (
            <button key={t.id} type="button" onClick={() => onTab(t.id)} aria-current={on ? 'page' : undefined}
              className={`relative flex h-[58px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${on ? 'text-indigo-600 dark:text-indigo-300' : 'text-muted'}`}>
              {on && <motion.span layoutId="tab-dot" className="absolute top-0 h-[3px] w-8 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500" />}
              <span className="relative">
                <t.icon size={22} strokeWidth={on ? 2.4 : 2} />
                {t.id === 'review' && due > 0 && <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">{due > 99 ? '99+' : due}</span>}
              </span>
              {t.label}
            </button>
          )
        })}
      </div>
    </nav>
  )
}

/* ---------- Écran Accueil ---------- */
function greeting(lang) {
  const h = new Date().getHours()
  if (lang === 'es') return h < 5 ? ['¡Hola, trasnochador!', 'Encore debout ?'] : h < 14 ? ['¡Buenos días!', 'Bonjour !'] : h < 21 ? ['¡Buenas tardes!', 'Bon après-midi !'] : ['¡Buenas noches!', 'Bonsoir !']
  return h < 5 ? ['Hello, night owl!', 'Encore debout ?'] : h < 12 ? ['Good morning!', 'Bonjour !'] : h < 18 ? ['Good afternoon!', 'Bon après-midi !'] : ['Good evening!', 'Bonsoir !']
}
/* Carte « Ton parcours » : prochaine séance, progression du niveau. */
function PathCard({ go }) {
  const { lang, path, detected } = useApp()
  const nx = nextSession(lang, path, detected)
  const lvl = nx?.level || unlockedLevel(lang, path, detected)
  const st = levelState(lang, lvl, path, detected)
  const open = () => { go('cours'); window.dispatchEvent(new CustomEvent('lf:cours-sub', { detail: 'cours' })) }
  return (
    <div className="glass rounded-3xl p-4" data-path-card>
      <div className="flex items-center justify-between gap-2">
        <p className="font-display font-extrabold">Ton parcours · {lvl}</p>
        <span className="text-sm tabular-nums text-muted">{st.sessions}/{st.total} séances</span>
      </div>
      <LiquidBar value={st.total ? (st.sessions / st.total) * 100 : 0} className="mt-2 h-2" />
      <button type="button" onClick={open} className="mt-3 flex w-full items-center gap-3 rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500 p-3 text-left text-white">
        <BookOpen size={20} className="shrink-0" />
        <span className="flex-1"><span className="block text-xs font-semibold uppercase tracking-wide text-white/80">{nx?.exam ? 'Prochaine étape' : 'Continuer'}</span>
          <span className="font-display font-extrabold">{nx ? (nx.exam ? `Examen ${nx.level}` : `${nx.unit.icon} ${nx.unit.title} · séance ${nx.n + 1}`) : 'Parcours terminé, bravo !'}</span></span>
        <ArrowRight size={18} />
      </button>
    </div>
  )
}

function HomeScreen({ go }) {
  const { level, setLevel, detected, openPlacement, dailyGoal: GOAL } = useApp()
  const { today, streak, due, week, lessonsDone, xp } = useStats()
  const player = playerLevel(xp)
  const { LEVELS, COURSE, FLASHCARDS } = useContent()
  const Lg = useLang()
  const pathOn = hasPath(useApp().lang)
  const L = LEVELS.find((l) => l.id === level) || LEVELS[0]
  const next = (COURSE[level] || []).find((x) => !lessonsDone.includes(x.id))
  const doneHere = (COURSE[level] || []).filter((x) => lessonsDone.includes(x.id)).length
  const word = useMemo(() => {
    const cards = FLASHCARDS[level] || []
    const n = Number(dayKey().replace(/-/g, ''))
    return cards[n % cards.length]
  }, [level, FLASHCARDS])
  const [en, fr] = greeting(Lg.id)
  const status = due ? `${due} révision${due > 1 ? 's' : ''} t’attend${due > 1 ? 'ent' : ''} aujourd’hui.`
    : today >= GOAL ? 'Objectif du jour atteint. Tu assures !'
    : streak ? `Série de ${streak} jour${streak > 1 ? 's' : ''} : on la prolonge ?` : 'Quelques minutes par jour suffisent. On y va ?'
  const pct = Math.min(1, today / GOAL)
  const train = (mode) => { go('train'); setTimeout(() => window.dispatchEvent(new CustomEvent('lf:mode', { detail: mode })), 60) }

  return (
    <div className="grid gap-4">
      <FloHello mood={due ? 'wave' : today >= GOAL ? 'cheer' : 'happy'} title={en} text={`${fr} ${status}`} />

      {/* Objectif du jour + série */}
      <div className="glass flex items-center gap-4 rounded-3xl p-4">
        <div className="relative h-[86px] w-[86px] shrink-0">
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
            <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" className="text-line/10" strokeWidth="10" />
            <motion.circle cx="50" cy="50" r="42" fill="none" stroke="url(#goalg)" strokeWidth="10" strokeLinecap="round"
              initial={{ pathLength: 0 }} animate={{ pathLength: Math.max(pct, .001) }} transition={{ duration: 1.1, ease: [.16, 1, .3, 1] }} />
            <defs><linearGradient id="goalg"><stop stopColor="#6366F1" /><stop offset="1" stopColor="#10B981" /></linearGradient></defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center"><span className="font-display text-xl font-extrabold leading-none">{today}</span><span className="text-[11px] text-muted">/ {GOAL} XP</span></div>
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-display font-extrabold">Objectif du jour</p>
          <p className="flex items-center gap-1.5 text-sm text-muted"><Flame size={15} className="text-rose-500" />{streak} jour{streak > 1 ? 's' : ''} de série</p>
          <div className="mt-2 flex gap-1">
            {week.map((d, i) => (
              <span key={d.key} title={d.key} className={`h-2 flex-1 rounded-full ${d.xp > 0 ? 'bg-gradient-to-r from-amber-400 to-rose-500' : i === 6 ? 'bg-line/20' : 'bg-line/10'}`} />
            ))}
          </div>
        </div>
      </div>

      <Checklist variant="card" />

      {due > 0 && (
        <button type="button" onClick={() => go('review')} className="flex items-center gap-3 rounded-3xl bg-gradient-to-r from-rose-500 to-amber-500 p-4 text-left text-white shadow-lg">
          <Brain size={26} className="shrink-0" />
          <span className="flex-1"><span className="block font-display text-lg font-extrabold">{due} révision{due > 1 ? 's' : ''} du jour</span><span className="text-sm text-white/85">Tes erreurs, revues au bon moment</span></span>
          <ArrowRight size={20} />
        </button>
      )}

      {!detected && (
        <button type="button" onClick={openPlacement} className="glass flex items-center gap-3 rounded-3xl p-4 text-left">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white"><Compass size={22} /></span>
          <span className="flex-1"><span className="block font-display font-extrabold">Trouve ton niveau en 1 minute</span><span className="text-sm text-muted">5 questions, et Flo t’oriente.</span></span>
          <ChevronRight size={20} className="text-muted" />
        </button>
      )}

      {/* Continuer le cours : parcours en séances (anglais) ou leçons */}
      {pathOn && <Quests />}
      {pathOn ? <PathCard go={go} /> : (
      <div className="glass rounded-3xl p-4">
        <div className="flex items-center justify-between">
          <p className="font-display font-extrabold">Ton parcours</p>
          <select value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Niveau" className="rounded-xl border border-line/10 bg-bg px-2.5 py-1.5 text-sm font-bold">
            {LEVELS.map((l) => <option key={l.id} value={l.id}>{l.id} · {l.name}</option>)}
          </select>
        </div>
        <div className="mt-2 flex items-center gap-2 text-sm text-muted"><span className="tabular-nums">{doneHere} / {(COURSE[level] || []).length} leçons</span><LiquidBar value={(doneHere / Math.max(1, (COURSE[level] || []).length)) * 100} className="h-2 flex-1" /></div>
        {next ? (
          <button type="button" onClick={() => { go('cours'); setTimeout(() => window.dispatchEvent(new CustomEvent('lf:lesson', { detail: next.id })), 80) }}
            className="mt-3 flex w-full items-center gap-3 rounded-2xl p-3 text-left text-white" style={{ background: `linear-gradient(135deg, ${L.color}, #6366F1)` }}>
            <BookOpen size={20} className="shrink-0" />
            <span className="flex-1"><span className="block text-xs font-semibold uppercase tracking-wide text-white/80">Continuer</span><span className="font-display font-extrabold">{next.title}</span></span>
            <ArrowRight size={18} />
          </button>
        ) : (
          <p className="mt-3 rounded-2xl bg-emerald-500/10 p-3 text-sm font-semibold text-emerald-700 dark:text-emerald-300">Toutes les leçons {level} sont validées. Passe au niveau suivant !</p>
        )}
      </div>

      )}

      {/* Mot du jour */}
      {word && (
        <div className="glass rounded-3xl p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Mot du jour · {level}</p>
          <div className="mt-1 flex items-center gap-3">
            <p className="flex-1 font-display text-2xl font-extrabold">{word.en} <span className="font-mono text-sm font-medium text-cyan-600 dark:text-cyan-400">{word.ipa}</span></p>
            <button type="button" onClick={() => speak(word.en)} aria-label={`Écouter « ${word.en} »`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-500 text-white"><Volume2 size={18} /></button>
          </div>
          <p className="text-[15px] font-semibold">{word.fr}</p>
          <button type="button" onClick={() => speak(word.ex)} className="mt-1 text-left text-sm text-muted">« {word.ex} »</button>
        </div>
      )}

      {/* Niveau de joueur */}
      <button type="button" onClick={() => go('profile')} className="glass flex items-center gap-3 rounded-3xl p-4 text-left">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-rose-500 text-2xl" aria-hidden>{player.icon}</span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center justify-between gap-2"><span className="font-display font-extrabold">Niveau {player.n} · {player.title}</span><span className="text-xs font-semibold tabular-nums text-muted">{player.into}/{player.need} XP</span></span>
          <LiquidBar value={player.pct * 100} className="mt-1.5 h-2" />
        </span>
        <ChevronRight size={20} className="shrink-0 text-muted" />
      </button>

      {/* Prononciation et dialogues */}
      <div className="grid grid-cols-2 gap-3">
        {[['prononciation', 'Prononciation', 'Les sons difficiles', Headphones, 'from-violet-500 to-indigo-500'], ['dialogues', 'Dialogues', 'Scènes de la vraie vie', MessagesSquare, 'from-emerald-500 to-cyan-500']].map(([sub, label, hint, Icon, c]) => (
          <button key={sub} type="button" onClick={() => { go('cours'); setTimeout(() => window.dispatchEvent(new CustomEvent('lf:cours-sub', { detail: sub })), 30) }}
            className={`flex flex-col items-start gap-2 rounded-3xl bg-gradient-to-br ${c} p-4 text-left text-white shadow-lg`}>
            <Icon size={22} />
            <span><span className="block font-display font-extrabold leading-tight">{label}</span><span className="block text-xs text-white/85">{hint}</span></span>
          </button>
        ))}
      </div>

      {/* Exercices rapides */}
      <div className="grid grid-cols-2 gap-3">
        {[['cards', 'Flashcards', Layers, 'from-indigo-500 to-violet-500'], ['quiz', 'Quiz express', ListChecks, 'from-cyan-500 to-sky-500'], ['voice', 'Prononciation', Mic2, 'from-emerald-500 to-teal-500'], ['chat', 'Parler avec Flo', Bot, 'from-amber-400 to-rose-500']].map(([m, label, Icon, c]) => (
          <button key={m} type="button" onClick={() => train(m)} className="glass flex flex-col items-start gap-2 rounded-3xl p-4 text-left">
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${c} text-white`}><Icon size={19} /></span>
            <span className="font-display font-extrabold leading-tight">{label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

/* ---------- Autres écrans ---------- */
const COURS_TABS = [['cours', 'Leçons'], ['prononciation', 'Prononciation'], ['dialogues', 'Dialogues'], ['faux-amis', 'Faux amis']]
function CoursScreen() {
  const { level, lessonsDone, pronDone, dialoguesDone, lang, path, detected } = useApp()
  const pathOn = hasPath(lang)
  const nx = pathOn ? nextSession(lang, path, detected) : null
  const pst = pathOn ? levelState(lang, nx?.level || unlockedLevel(lang, path, detected), path, detected) : null
  const [sub, setSub] = useState(() => { try { return sessionStorage.getItem('lf:cours-sub') || 'cours' } catch { return 'cours' } })
  useEffect(() => {
    const f = (e) => setSub(e.detail)
    window.addEventListener('lf:cours-sub', f); return () => window.removeEventListener('lf:cours-sub', f)
  }, [])
  useEffect(() => { try { sessionStorage.setItem('lf:cours-sub', sub) } catch {} }, [sub])
  const { COURSE, PRON_LESSONS, DIALOGUES } = useContent()
  const all = COURSE[level] || []
  const d = all.filter((x) => lessonsDone.includes(x.id)).length
  const pronHere = PRON_LESSONS.filter((x) => pronDone.includes(x.id)).length
  const dlgHere = DIALOGUES.filter((x) => dialoguesDone.includes(x.id)).length
  const hello = {
    cours: pathOn
      ? ['happy', `Niveau ${nx?.level || level} : ${pst.sessions} / ${pst.total} séances`, nx?.exam ? 'Toutes les unités sont faites : passe l’examen pour ouvrir le niveau suivant.' : 'Des séances courtes et variées. Fais-en une ou deux par jour !']
      : ['think', `Niveau ${level} : ${d} / ${all.length} leçons`, d === all.length ? 'Bravo, tout est validé ! Choisis un autre niveau.' : 'Ouvre une leçon, écoute les exemples, puis valide-la avec le quiz.'],
    prononciation: ['listen', `${pronHere} / ${PRON_LESSONS.length} sons maîtrisés`, 'Écoute, reconnais, puis parle : je t’écoute grâce à la reconnaissance vocale.'],
    dialogues: ['wave', `${dlgHere} / ${DIALOGUES.length} dialogues compris`, 'Écoute une scène de la vraie vie, puis rejoue-la avec moi.'],
    'faux-amis': ['think', 'Attention aux faux amis !', 'Ces mots ressemblent au français mais ne veulent pas dire la même chose.'],
  }[sub]
  return (
    <>
      <FloHello mood={hello[0]} title={hello[1]} text={hello[2]} />
      <div className="no-scrollbar -mx-4 mb-1 overflow-x-auto px-4 pt-1">
        <div role="tablist" aria-label="Rubriques du cours" className="flex w-max gap-1.5">
          {COURS_TABS.map(([id, label]) => [id, id === 'cours' && pathOn ? 'Parcours' : label]).map(([id, label]) => (
            <button key={id} role="tab" type="button" aria-selected={sub === id} onClick={() => { setSub(id); window.scrollTo(0, 0) }}
              className={`min-h-[42px] rounded-full px-4 text-sm font-semibold transition-colors ${sub === id ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow' : 'border border-line/10 text-muted'}`}>{label}</button>
          ))}
        </div>
      </div>
      <div hidden={sub !== 'cours'}><Lessons app /></div>
      <div hidden={sub !== 'prononciation'}><Pronunciation app /></div>
      <div hidden={sub !== 'dialogues'}><Dialogues app /></div>
      <div hidden={sub !== 'faux-amis'}><FalseFriends /></div>
    </>
  )
}
function TrainScreen() {
  return (
    <>
      <FloHello mood="listen" title="Entraîne-toi avec moi" text="Une erreur ? Pas grave : je la garde pour ta révision de demain." />
      <Lab app />
    </>
  )
}
function ReviewScreen() {
  const { review } = useApp()
  const s = reviewStats(review)
  return (
    <>
      <FloHello mood={s.due ? 'wave' : 'happy'} title={s.due ? `${s.due} révision${s.due > 1 ? 's' : ''} aujourd’hui` : 'Rien à réviser pour l’instant'} text={s.due ? 'Revoyons ensemble ce qui t’a posé problème.' : s.mastered ? `${s.mastered} élément${s.mastered > 1 ? 's' : ''} maîtrisé${s.mastered > 1 ? 's' : ''}. Continue comme ça !` : 'Tes erreurs arriveront ici automatiquement.'} />
      <div className="glass rounded-[28px] p-4"><Review accent="US" /></div>
    </>
  )
}
function ProfileScreen() {
  return (
    <>
      <ProfileHeader />
      <div className="mb-4 grid gap-4"><PlayerCard /><BadgeGrid /></div>
      <FriendsAppSection />
      <p className="mb-2 px-1 font-display text-lg font-bold">Réglages</p>
      <ProfileEditor showHeader={false} />
      <Reminder />
      <Dashboard app />
      <Faq />
      <p className="flex items-center justify-center gap-2 pb-4 text-xs text-muted"><Logo className="h-5 w-5" />LinguaFlow · Apprendre l’anglais et l’espagnol</p>
    </>
  )
}

/* ---------- L'application ---------- */
const SCREENS = [['home', memo(HomeScreen)], ['cours', memo(CoursScreen)], ['train', memo(TrainScreen)], ['review', memo(ReviewScreen)], ['profile', memo(ProfileScreen)]]
export default function AppShell() {
  const { review } = useApp()
  const due = reviewStats(review).due
  const [tab, setTab] = useState(() => {
    try {
      if (new URLSearchParams(location.search).has('revision')) return 'review'
      if (openFriends) return 'profile'
      return sessionStorage.getItem('lf:tab') || 'home'
    } catch { return 'home' }
  })
  // Les écrans déjà ouverts restent en mémoire (masqués) : revenir sur un onglet est instantané
  // et garde son état (conversation avec Flo, quiz en cours, position de défilement).
  const [visited, setVisited] = useState(() => new Set([tab]))
  const pos = useRef({})
  const tabRef = useRef(tab)
  tabRef.current = tab
  useEffect(() => { trackSection(`app-${tab}`) }, [tab])
  const go = useCallback((t) => {
    const cur = tabRef.current
    if (t === cur) { window.scrollTo({ top: 0, behavior: 'smooth' }); return }
    pos.current[cur] = window.scrollY
    setVisited((v) => (v.has(t) ? v : new Set(v).add(t)))
    setTab(t)
  }, [])
  // Après le démarrage, quand le téléphone est inactif, on prépare les autres onglets un par un :
  // la première ouverture de chaque onglet devient aussi instantanée.
  useEffect(() => {
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200))
    const cancel = window.cancelIdleCallback || clearTimeout
    let h
    const next = () => {
      setVisited((v) => {
        const missing = SCREENS.find(([id]) => !v.has(id))
        if (!missing) return v
        h = idle(next, { timeout: 2000 })
        return new Set(v).add(missing[0])
      })
    }
    const start = setTimeout(() => { h = idle(next, { timeout: 2000 }) }, 1200)
    return () => { clearTimeout(start); cancel(h) }
  }, [])
  useLayoutEffect(() => {
    window.scrollTo(0, pos.current[tab] || 0)
    try { sessionStorage.setItem('lf:tab', tab) } catch {}
  }, [tab])
  useEffect(() => {
    window.__lfApp = true
    document.documentElement.classList.add('app-mode')
    if (new URLSearchParams(location.search).has('revision')) history.replaceState(null, '', location.pathname)
    const goto = (e) => {
      const id = e.detail
      const t = SECTION_TAB[id] || 'home'
      if (t === 'cours') window.dispatchEvent(new CustomEvent('lf:cours-sub', { detail: id === 'parcours' ? 'cours' : id }))
      setVisited((v) => (v.has(t) ? v : new Set(v).add(t)))
      setTab(t)
      setTimeout(() => {
        if (['labo', 'accueil', 'cours', 'progression', 'prononciation', 'dialogues', 'faux-amis', 'parcours'].includes(id)) return window.scrollTo(0, 0)
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 120)
    }
    const mode = (e) => { if (e.detail === 'review') { setVisited((v) => new Set(v).add('review')); setTab('review') } }
    window.addEventListener('lf:goto', goto); window.addEventListener('lf:mode', mode)
    return () => { window.__lfApp = false; document.documentElement.classList.remove('app-mode'); window.removeEventListener('lf:goto', goto); window.removeEventListener('lf:mode', mode) }
  }, [])

  return (
    <div className="noise relative min-h-[100dvh]">
      <TopBar tab={tab} onTab={go} />
      <main className="app-screen mx-auto max-w-xl px-4 pb-[calc(84px+env(safe-area-inset-bottom))] pt-[calc(68px+env(safe-area-inset-top))]">
        {SCREENS.map(([id, Screen]) => visited.has(id) && (
          <div key={id} role="region" hidden={tab !== id} className={tab === id ? 'screen' : undefined} aria-label={TABS.find((t) => t.id === id).label}>
            <Screen go={go} />
          </div>
        ))}
      </main>
      <TabBar tab={tab} onTab={go} due={due} />
      <AppTour />
    </div>
  )
}
