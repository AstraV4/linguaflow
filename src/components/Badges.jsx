import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Lock, Trophy, Check, ArrowRight, Lightbulb } from 'lucide-react'
import Mascot from './Mascot.jsx'
import Avatar from './Avatar.jsx'
import { LiquidBar, Sheet, Button } from './ui.jsx'
import { useApp, scrollToId } from '../lib/store.jsx'
import { badgeList, playerLevel, TITLES, BADGE_HELP } from '../lib/badges.js'
import { celebrate } from '../lib/fx.js'

function useProgress() {
  const a = useApp()
  return { xp: a.xp, detected: a.detected, detectedEn: a.detectedEn, langLevels: a.langLevels, learned: a.learned, bestStreak: a.bestStreak, days: a.days, lessonsDone: a.lessonsDone, review: a.review, pronDone: a.pronDone, dialoguesDone: a.dialoguesDone, badgesSeen: a.badgesSeen }
}

/* ---------- Carte de joueur : niveau, titre, XP jusqu'au niveau suivant ---------- */
export function PlayerCard() {
  const { xp, profile } = useApp()
  const L = playerLevel(xp)
  const next = TITLES.find(([min]) => min > L.n)
  return (
    <div className="glass relative overflow-hidden rounded-3xl p-5">
      <div className="relative flex items-center gap-4">
        <div className="relative shrink-0">
          <Avatar avatar={profile.avatar} mood="cheer" size="h-24 w-24" title="Ton avatar" />
          <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 px-2.5 py-0.5 text-xs font-extrabold text-white shadow">Niv. {L.n}</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Ton titre</p>
          <p className="font-display text-2xl font-extrabold leading-tight">{L.icon} {L.title}</p>
          <div className="mt-2 flex items-center justify-between text-sm"><span className="text-muted">Vers le niveau {L.n + 1}</span><span className="font-semibold tabular-nums">{L.into} / {L.need} XP</span></div>
          <LiquidBar value={L.pct * 100} className="mt-1 h-2.5" />
          {next && <p className="mt-2 text-xs text-muted">Prochain titre au niveau {next[0]} : {next[2]} {next[1]}</p>}
        </div>
      </div>
    </div>
  )
}

/* ---------- Fiche d'un badge : comment l'obtenir et où aller ---------- */
function goTo(target, openPlacement) {
  if (target === 'placement') return openPlacement()
  if (target.startsWith('mode:')) {
    const mode = target.slice(5)
    scrollToId('labo')
    setTimeout(() => window.dispatchEvent(new CustomEvent('lf:mode', { detail: mode })), 350)
    return
  }
  scrollToId(target)
}
function BadgeSheet({ b, onClose }) {
  const { openPlacement } = useApp()
  const help = BADGE_HELP[b.id] || {}
  const progress = b.unitPct ? `${b.v} %` : `${b.v} / ${b.goal}`
  return (
    <Sheet title={`Badge · ${b.cat}`} onClose={onClose}>
      <div className="flex items-center gap-4">
        <span className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl border text-5xl ${b.earned ? 'border-amber-400/40 bg-gradient-to-br from-amber-400/20 to-rose-500/10' : 'border-dashed border-line/20'}`} aria-hidden>
          <span className={b.earned ? '' : 'opacity-40 grayscale'}>{b.icon}</span>
        </span>
        <div className="min-w-0">
          <p className="font-display text-2xl font-extrabold leading-tight">{b.name}</p>
          <p className={`mt-1 inline-flex items-center gap-1.5 text-sm font-semibold ${b.earned ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted'}`}>
            {b.earned ? <><Check size={15} />Obtenu</> : <><Lock size={14} />À débloquer</>}
          </p>
        </div>
      </div>
      <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-muted">Comment l’obtenir</p>
      <p className="mt-1 text-[15px] leading-relaxed">{help.how || b.desc}</p>
      {!b.earned && (
        <div className="mt-4">
          <div className="flex items-center justify-between text-sm"><span className="text-muted">Ta progression</span><span className="font-semibold tabular-nums">{progress}</span></div>
          <LiquidBar value={b.pct * 100} className="mt-1.5 h-2.5" />
        </div>
      )}
      {help.tip && <p className="mt-4 flex items-start gap-2 rounded-2xl bg-cyan-500/10 px-4 py-3 text-sm"><Lightbulb size={16} className="mt-0.5 shrink-0 text-cyan-500" />{help.tip}</p>}
      {help.go && !b.earned && (
        <Button className="mt-5 w-full" onClick={() => { onClose(); setTimeout(() => goTo(help.go[1], openPlacement), 200) }}>{help.go[0]}<ArrowRight size={17} /></Button>
      )}
    </Sheet>
  )
}

/* ---------- Grille de badges ---------- */
export function BadgeGrid() {
  const p = useProgress()
  const list = useMemo(() => badgeList(p), [p.xp, p.detected, p.learned, p.bestStreak, p.days, p.lessonsDone, p.review, p.pronDone, p.dialoguesDone, p.badgesSeen, p.langLevels, p.detectedEn]) // eslint-disable-line react-hooks/exhaustive-deps
  const earned = list.filter((b) => b.earned).length
  const [sel, setSel] = useState(null)
  const b = list.find((x) => x.id === sel)
  return (
    <div className="glass rounded-3xl p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 font-display text-lg font-extrabold"><Trophy size={19} className="text-amber-500" />Badges</p>
        <span className="text-sm font-semibold tabular-nums text-muted">{earned} / {list.length}</span>
      </div>
      <LiquidBar value={(earned / list.length) * 100} className="mt-2 h-2" color="from-amber-400 via-rose-500 to-indigo-500" />
      <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6">
        {list.map((x) => (
          <button key={x.id} type="button" onClick={() => setSel(x.id)} aria-haspopup="dialog"
            aria-label={`${x.name} : ${x.desc}${x.earned ? ' (obtenu)' : ` (${Math.round(x.pct * 100)} %)`}`}
            className={`relative flex aspect-square flex-col items-center justify-center rounded-2xl border text-center transition-colors ${x.earned ? 'border-amber-400/40 bg-gradient-to-br from-amber-400/20 to-rose-500/10' : 'border-dashed border-line/15'} ${sel === x.id ? 'ring-2 ring-indigo-500' : ''}`}>
            <span className={`text-2xl leading-none sm:text-3xl ${x.earned ? '' : 'opacity-30 grayscale'}`} aria-hidden>{x.icon}</span>
            {!x.earned && <Lock size={11} className="absolute right-1.5 top-1.5 text-muted" />}
            {!x.earned && x.pct > 0 && <span className="absolute inset-x-2 bottom-1.5 h-1 overflow-hidden rounded-full bg-line/10"><span className="block h-full rounded-full bg-indigo-500" style={{ width: `${x.pct * 100}%` }} /></span>}
          </button>
        ))}
      </div>
      <p className="mt-3 flex items-center gap-2 text-sm text-muted"><Lightbulb size={15} className="shrink-0 text-cyan-500" />Touche un badge pour savoir comment l’obtenir.</p>
      <AnimatePresence>{b && <BadgeSheet key={b.id} b={b} onClose={() => setSel(null)} />}</AnimatePresence>
    </div>
  )
}

/* ---------- Célébrations : nouveau badge ou nouveau niveau ---------- */
const INIT = 'lf:badges-init'
const LEVEL = 'lf:player-level'
export function Celebrations() {
  const p = useProgress()
  const { account, markBadges, profile } = useApp()
  // Pas de fête pendant l'accueil ni pendant la visite de l'application : elle attend la fin.
  const paused = !profile.onboarded || (typeof window !== 'undefined' && !!window.__lfApp && !profile.tourDone)
  const pausedRef = useRef(paused)
  pausedRef.current = paused
  const [toast, setToast] = useState(null)
  const queue = useRef([])
  const timer = useRef(null)
  const ready = account.status !== 'checking'
  const list = useMemo(() => badgeList(p), [p.xp, p.detected, p.learned, p.bestStreak, p.days, p.lessonsDone, p.review, p.pronDone, p.dialoguesDone, p.badgesSeen, p.langLevels, p.detectedEn]) // eslint-disable-line react-hooks/exhaustive-deps
  const level = playerLevel(p.xp)

  const showing = useRef(false)
  const show = () => {
    if (showing.current || pausedRef.current || !queue.current.length) return
    const next = queue.current.shift()
    showing.current = true
    setToast(next); celebrate()
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(null), 4200)
  }
  useEffect(() => {
    if (toast) return
    showing.current = false
    const t = setTimeout(show, 300)
    return () => clearTimeout(t)
  }, [toast]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => { if (!paused) { const t = setTimeout(show, 600); return () => clearTimeout(t) } }, [paused]) // eslint-disable-line react-hooks/exhaustive-deps

  // Badges : au tout premier passage, les badges déjà mérités sont enregistrés sans fête.
  useEffect(() => {
    if (!ready) return
    const fresh = list.filter((b) => b.earned && !p.badgesSeen.includes(b.id))
    if (!fresh.length) { try { localStorage.setItem(INIT, '1') } catch {} ; return }
    markBadges(fresh.map((b) => b.id))
    let first = true
    try { first = !localStorage.getItem(INIT); localStorage.setItem(INIT, '1') } catch {}
    if (first) return
    if (fresh.length > 2) queue.current.push({ kind: 'many', n: fresh.length, icon: fresh[0].icon })
    else fresh.forEach((b) => queue.current.push({ kind: 'badge', b }))
    show()
  }, [ready, list]) // eslint-disable-line react-hooks/exhaustive-deps

  // Niveau de joueur : fête à chaque passage de niveau.
  useEffect(() => {
    if (!ready) return
    let prev = 0
    try { prev = Number(localStorage.getItem(LEVEL)) || 0 } catch {}
    if (level.n === prev) return
    try { localStorage.setItem(LEVEL, String(level.n)) } catch {}
    if (prev && level.n > prev) { queue.current.push({ kind: 'level', n: level.n, title: level.title, icon: level.icon }); show() }
  }, [ready, level.n]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <AnimatePresence>
      {toast && (
        <motion.button key={JSON.stringify(toast)} type="button" onClick={() => setToast(null)} role="status" aria-live="polite"
          initial={{ opacity: 0, y: -30, scale: .9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -20 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          className="fixed inset-x-3 top-[calc(12px+env(safe-area-inset-top))] z-[70] mx-auto flex max-w-sm items-center gap-3 rounded-3xl border border-amber-400/40 bg-bg/95 p-3 text-left shadow-2xl">
          <Mascot mood="cheer" className="h-16 w-14 shrink-0" title="Flo fait la fête" />
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold uppercase tracking-wide text-amber-600 dark:text-amber-400">
              {toast.kind === 'level' ? 'Niveau supérieur !' : toast.kind === 'many' ? 'Badges débloqués !' : 'Nouveau badge !'}
            </span>
            <span className="block font-display text-lg font-extrabold leading-tight">
              {toast.kind === 'level' ? `${toast.icon} Niveau ${toast.n} · ${toast.title}` : toast.kind === 'many' ? `${toast.icon} ${toast.n} nouveaux badges` : `${toast.b.icon} ${toast.b.name}`}
            </span>
            <span className="block text-sm text-muted">{toast.kind === 'badge' ? toast.b.desc : toast.kind === 'many' ? 'Va les voir dans ton profil.' : 'Continue comme ça, Flo est fier de toi !'}</span>
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  )
}
