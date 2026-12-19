// Carte « Quêtes du jour » : 3 objectifs quotidiens, étoiles à récupérer, coffre bonus quand tout est fait.
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Star, Check, Gift, Clock } from 'lucide-react'
import { useApp } from '../lib/store.jsx'
import { questState } from '../lib/quests.js'
import { dayKey } from '../lib/days.js'
import { sfx } from '../lib/sfx.js'
import { floSay } from '../lib/flo.js'
import { celebrate } from '../lib/fx.js'

function useMidnight() {
  const [, tick] = useState(0)
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 60000); return () => clearInterval(t) }, [])
  const now = new Date(), end = new Date(now); end.setHours(24, 0, 0, 0)
  const m = Math.max(1, Math.round((end - now) / 60000))
  return m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` : `${m} min`
}

export default function Quests({ className = '' }) {
  const { profile, days, dailyGoal, claimQuest } = useApp()
  const left = useMidnight()
  const st = questState(profile.quests, { todayXp: days?.[dayKey()] || 0, dailyGoal })
  const take = (q) => {
    claimQuest(q.id, q.stars); sfx('reward')
    floSay('cheer', `+${q.stars} étoiles !`)
  }
  const openChest = () => { claimQuest('chest', st.chest.stars); sfx('done'); celebrate(); floSay('cheer', `Coffre ouvert : +${st.chest.stars} étoiles !`) }
  const done = st.list.filter((q) => q.done).length
  return (
    <div className={`glass rounded-3xl p-4 ${className}`} data-quests>
      <div className="flex items-center justify-between gap-2">
        <p className="font-display text-lg font-extrabold">Quêtes du jour</p>
        <span className="flex items-center gap-1 text-xs text-muted"><Clock size={13} />Nouvelles quêtes dans {left}</span>
      </div>
      <ul className="mt-3 grid gap-2">
        {st.list.map((q) => (
          <li key={q.id} className="flex items-center gap-3 rounded-2xl border border-line/10 bg-line/[0.03] px-3 py-2.5" data-quest={q.id}>
            <span className="text-2xl" aria-hidden>{q.icon}</span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-snug">{q.label}</p>
              <div className="mt-1.5 flex items-center gap-2">
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-line/10"><motion.span className="block h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500" initial={false} animate={{ width: `${(q.value / q.goal) * 100}%` }} /></span>
                <span className="shrink-0 text-xs tabular-nums text-muted">{q.value}/{q.goal}</span>
              </div>
            </div>
            {q.claimed ? (
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" aria-label="Récompense récupérée"><Check size={20} /></span>
            ) : q.done ? (
              <button type="button" onClick={() => take(q)} data-claim className="flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-3 text-sm font-extrabold text-amber-950 shadow">
                <Star size={15} fill="currentColor" />+{q.stars}
              </button>
            ) : (
              <span className="flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl px-2 text-sm font-bold text-muted" aria-label={`Récompense : ${q.stars} étoiles`}><Star size={14} />{q.stars}</span>
            )}
          </li>
        ))}
      </ul>
      {st.chest.claimed ? (
        <p className="mt-3 text-center text-sm font-semibold text-emerald-600 dark:text-emerald-400">Toutes les quêtes sont faites. À demain !</p>
      ) : (
        <button type="button" onClick={openChest} disabled={!st.chest.ready} data-chest
          className={`mt-3 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold ${st.chest.ready ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-lg' : 'border border-dashed border-line/20 text-muted'}`}>
          <Gift size={18} />{st.chest.ready ? `Ouvrir le coffre (+${st.chest.stars} étoiles)` : `Coffre bonus : récupère les 3 quêtes (${done}/3 terminées)`}
        </button>
      )}
    </div>
  )
}
