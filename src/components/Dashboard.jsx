import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { Flame, Award, Footprints, Zap, Compass, Layers, Crown, Lock, TrendingUp, BarChart3, Cloud, CloudUpload } from 'lucide-react'
import { SectionHead, Counter, LiquidBar, Tilt, staggerParent, staggerChild } from './ui.jsx'
import { useApp } from '../lib/store.jsx'
import { LEVEL_IDS } from '../data/content.js'
import { lastWeek, streakOf } from '../lib/days.js'
import { reviewStats } from '../lib/review.js'
import Reminder from './Reminder.jsx'

const DAY = ['D', 'L', 'M', 'M', 'J', 'V', 'S'] // getDay() : 0 = dimanche

function Chart({ week }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  const [w, setW] = useState(600)
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, e.contentRect.width)))
    ref.current && ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  const data = week.map((d) => d.xp)
  const H = 180, pad = 24, max = Math.max(120, ...data)
  const pts = data.map((v, i) => [pad + (i * (w - pad * 2)) / (data.length - 1), H - pad - (v / max) * (H - pad * 2)])
  const line = pts.map((p, i) => {
    if (!i) return `M${p[0]} ${p[1]}`
    const [px, py] = pts[i - 1], cx = (px + p[0]) / 2
    return `C${cx} ${py} ${cx} ${p[1]} ${p[0]} ${p[1]}`
  }).join(' ')
  const area = `${line} L${pts.at(-1)[0]} ${H - pad} L${pts[0][0]} ${H - pad} Z`
  return (
    <div ref={ref} className="w-full">
      <svg width={w} height={H} viewBox={`0 0 ${w} ${H}`} className="block max-w-full" role="img" aria-label="XP gagnés sur les 7 derniers jours">
        <defs>
          <linearGradient id="ar" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#6366F1" stopOpacity=".45" /><stop offset="1" stopColor="#06B6D4" stopOpacity="0" /></linearGradient>
          <linearGradient id="ln"><stop stopColor="#6366F1" /><stop offset=".6" stopColor="#06B6D4" /><stop offset="1" stopColor="#10B981" /></linearGradient>
        </defs>
        <motion.path d={area} fill="url(#ar)" initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: .8, duration: .8 }} />
        <motion.path d={line} fill="none" stroke="url(#ln)" strokeWidth="3.5" strokeLinecap="round" initial={{ pathLength: 0 }} animate={inView ? { pathLength: 1 } : {}} transition={{ duration: 1.6, ease: [.16, 1, .3, 1] }} />
        {pts.map(([x, y], i) => (
          <g key={i}>
            <motion.circle cx={x} cy={y} r={i === pts.length - 1 ? 7 : 4.5} fill={i === pts.length - 1 ? '#10B981' : '#6366F1'} stroke="rgb(var(--bg))" strokeWidth="2.5"
              initial={{ scale: 0 }} animate={inView ? { scale: 1 } : {}} transition={{ delay: .3 + i * .15, type: 'spring' }} />
            <text x={x} y={H - 4} textAnchor="middle" fontSize="12" fill="currentColor" className="text-muted">{i === pts.length - 1 ? 'Auj.' : DAY[week[i].date.getDay()]}</text>
            <text x={x} y={y - 12} textAnchor="middle" fontSize="11" fontWeight="700" fill="currentColor">{data[i]}</text>
          </g>
        ))}
      </svg>
    </div>
  )
}

export default function Dashboard() {
  const { xp, days, lessonsDone, review, learned, bestStreak, detected, account, openAccount } = useApp()
  const week = lastWeek(days)
  const today = week[6].xp
  const streakDays = streakOf(days)
  const weekXp = week.reduce((a, d) => a + d.xp, 0)
  const goal = 50
  const badges = [
    { icon: Footprints, name: 'Premiers pas', desc: 'Gagner vos premiers XP', ok: xp > 0, c: 'from-emerald-400 to-emerald-600' },
    { icon: Compass, name: 'Boussole', desc: 'Passer le test de placement', ok: !!detected, c: 'from-indigo-400 to-indigo-600' },
    { icon: Flame, name: 'En feu', desc: 'Série de 3 bonnes réponses', ok: bestStreak >= 3, c: 'from-amber-400 to-rose-500' },
    { icon: Layers, name: 'Collectionneur', desc: 'Maîtriser 8 flashcards', ok: learned >= 8, c: 'from-cyan-400 to-cyan-600' },
    { icon: Zap, name: 'Éclair', desc: 'Atteindre 100 XP', ok: xp >= 100, c: 'from-violet-400 to-indigo-600' },
    { icon: Crown, name: 'Sommet', desc: 'Niveau C1 ou plus détecté', ok: detected && LEVEL_IDS.indexOf(detected) >= 4, c: 'from-amber-300 to-amber-500' },
  ]
  const unlocked = badges.filter((b) => b.ok).length

  return (
    <section id="progression" className="relative py-24 sm:py-32">
      <div className="wrap">
        <SectionHead icon={BarChart3} eyebrow="Progression" title={<>Votre progression, <span className="grad-text">visible chaque jour</span></>}
          sub="XP, série quotidienne et badges : les compteurs ci-dessous réagissent réellement à ce que vous faites dans le labo et le test de placement." />

        {(account.status === 'guest' || account.status === 'user') && (
          <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="glass mb-4 flex flex-col items-start gap-3 rounded-3xl p-5 sm:flex-row sm:items-center">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white">
              {account.status === 'user' ? <Cloud size={20} /> : <CloudUpload size={20} />}
            </span>
            <p className="flex-1 text-[15px]">
              {account.status === 'user'
                ? <>Progression sauvegardée sur votre compte <strong>{account.email}</strong>. Elle vous suit sur tous vos appareils.</>
                : <>Ces compteurs ne sont enregistrés que sur cet appareil. <strong>Créez un compte gratuit</strong> pour les sauvegarder et les retrouver partout.</>}
            </p>
            <button onClick={openAccount} className="chip min-h-[44px] shrink-0 bg-indigo-500/15 !px-4 font-semibold text-indigo-600 hover:bg-indigo-500/25 dark:text-indigo-300">
              {account.status === 'user' ? 'Mon compte' : 'Créer un compte'}
            </button>
          </motion.div>
        )}

        <Reminder />

        <motion.div variants={staggerParent} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-80px' }} className="grid gap-4 lg:grid-cols-3">
          <motion.div variants={staggerChild}>
            <Tilt max={6} className="glass relative h-full overflow-hidden rounded-3xl p-6">
              <div aria-hidden className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-gradient-to-br from-amber-400/40 to-rose-500/30 blur-3xl" />
              <div className="relative flex items-center gap-4">
                <motion.div animate={{ rotate: [-4, 4, -4], scale: [1, 1.08, 1] }} transition={{ duration: 2.2, repeat: Infinity }}
                  className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-rose-500 text-white shadow-[0_10px_40px_-10px_#F43F5E]"><Flame size={32} /></motion.div>
                <div><p className="font-display text-5xl font-extrabold leading-none"><Counter to={streakDays} /></p><p className="mt-1 text-sm text-muted">{streakDays > 1 ? 'jours de série' : 'jour de série'}</p></div>
              </div>
              <div className="relative mt-6 grid grid-cols-7 gap-1.5">
                {week.map((d, i) => {
                  const lit = d.xp > 0
                  return (
                    <div key={d.key} className="text-center">
                      <motion.div initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: .3 + i * .06, type: 'spring' }}
                        className={`mx-auto flex aspect-square w-full max-w-[40px] items-center justify-center rounded-xl ${lit ? 'bg-gradient-to-br from-amber-400 to-rose-500 text-white' : 'border-2 border-dashed border-line/20 text-muted'}`}>
                        {lit ? <Flame size={14} /> : i === 6 ? '?' : ''}
                      </motion.div>
                      <span className="mt-1 block text-[11px] text-muted">{i === 6 ? 'Auj.' : DAY[d.date.getDay()]}</span>
                    </div>
                  )
                })}
              </div>
              <div className="relative mt-6">
                <div className="mb-2 flex justify-between text-sm"><span className="font-medium">Objectif du jour</span><span className="tabular-nums text-muted">{Math.min(today, goal)} / {goal} XP</span></div>
                <LiquidBar value={(today / goal) * 100} className="h-4" color="from-amber-400 via-rose-500 to-indigo-500" />
                <p className="mt-2 text-xs text-muted">{today >= goal ? 'Objectif atteint, bravo ! Revenez demain pour prolonger la série.' : 'Faites quelques exercices pour remplir la jauge et allumer la flamme du jour.'}</p>
              </div>
            </Tilt>
          </motion.div>

          <motion.div variants={staggerChild} className="lg:col-span-2">
            <div className="glass h-full rounded-3xl p-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="flex items-center gap-2 text-sm text-muted"><TrendingUp size={15} className="text-emerald-500" />XP des 7 derniers jours</p>
                  <p className="mt-1 font-display text-4xl font-extrabold"><Counter to={weekXp} /> <span className="text-lg text-muted">XP</span></p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="chip bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">Niveau {detected || '—'}</span>
                  <span className="chip bg-emerald-500/15 text-emerald-500">{learned} mots maîtrisés</span>
                  <span className="chip bg-cyan-500/15 text-cyan-600 dark:text-cyan-400">{lessonsDone.length} leçon{lessonsDone.length > 1 ? 's' : ''} terminée{lessonsDone.length > 1 ? 's' : ''}</span>
                  {reviewStats(review).due > 0 && <span className="chip bg-rose-500/15 text-rose-600 dark:text-rose-400">{reviewStats(review).due} à réviser</span>}
                </div>
              </div>
              <div className="mt-4"><Chart week={week} /></div>
              <p className="mt-2 text-xs text-muted">{weekXp ? `Total depuis le début : ${xp} XP.` : 'Le graphique se remplit au fil de vos séances : chaque bonne réponse rapporte des XP.'}</p>
            </div>
          </motion.div>

          <motion.div variants={staggerChild} className="lg:col-span-3">
            <div className="glass rounded-3xl p-6">
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-2 font-display text-lg font-bold"><Award size={18} className="text-amber-400" />Badges</p>
                <span className="text-sm text-muted">{unlocked} / {badges.length} débloqués</span>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {badges.map((b) => (
                  <motion.div key={b.name} whileHover={{ y: -6, rotate: b.ok ? -2 : 0 }} className={`relative rounded-2xl border p-4 text-center transition-colors ${b.ok ? 'border-line/10 bg-line/[0.04]' : 'border-dashed border-line/15'}`}>
                    <motion.div initial={false} animate={b.ok ? { scale: [0.6, 1.15, 1], rotate: [0, -10, 0] } : { scale: 1 }} transition={{ duration: .6 }}
                      className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${b.ok ? `bg-gradient-to-br ${b.c} text-white shadow-lg` : 'bg-line/5 text-muted'}`}>
                      {b.ok ? <b.icon size={24} /> : <Lock size={20} />}
                    </motion.div>
                    <p className={`mt-3 text-sm font-bold ${b.ok ? '' : 'text-muted'}`}>{b.name}</p>
                    <p className="mt-0.5 text-xs text-muted">{b.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
