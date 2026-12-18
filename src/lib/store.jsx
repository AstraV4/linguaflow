import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react'
import * as api from './account.js'
import { dayKey, mergeDays, cleanDays, cleanLessons, mergeLessons } from './days.js'
import { cleanReview, mergeReview, mistake, grade } from './review.js'

const KEY = 'linguaflow:v1'
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } }
const write = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch {} }

const Ctx = createContext(null)
export function AppProvider({ children }) {
  const saved = read()
  const [theme, setTheme] = useState(saved.theme || 'dark')
  const [level, setLevel] = useState(saved.level || 'A1')
  const [detected, setDetected] = useState(saved.detected || null)
  const [xp, setXp] = useState(saved.xp || 0)
  const [learned, setLearned] = useState(saved.learned || 0)
  const [bestStreak, setBestStreak] = useState(saved.bestStreak || 0)
  const [days, setDays] = useState(() => cleanDays(saved.days))
  const [lessonsDone, setLessonsDone] = useState(() => cleanLessons(saved.lessonsDone))
  const [review, setReview] = useState(() => cleanReview(saved.review))
  const [placementOpen, setPlacementOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  // Compte : checking | unavailable | guest | user ; sync : idle | saving | saved | error
  const [account, setAccount] = useState({ status: 'checking', email: null, sync: 'idle' })
  const lastSynced = useRef(null)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.style.colorScheme = theme
  }, [theme])
  useEffect(() => { write({ theme, level, detected, xp, learned, bestStreak, days, lessonsDone, review }) }, [theme, level, detected, xp, learned, bestStreak, days, lessonsDone, review])

  /* ---------- Synchronisation de la progression avec le compte ---------- */
  const snapshot = { level, detected, xp, learned, bestStreak, days, lessonsDone, review, theme }
  const applyProgress = useCallback((p) => {
    if (!p) return
    setLevel(p.level); setDetected(p.detected); setXp(p.xp); setLearned(p.learned); setBestStreak(p.bestStreak); setDays(cleanDays(p.days)); setLessonsDone(cleanLessons(p.lessonsDone)); setReview(cleanReview(p.review))
  }, [])
  // Réponse du serveur : ne fait jamais reculer ce qui a progressé pendant l'envoi.
  const absorb = useCallback((p) => {
    if (!p) return
    setXp((v) => Math.max(v, p.xp)); setLearned((v) => Math.max(v, p.learned)); setBestStreak((v) => Math.max(v, p.bestStreak)); setDays((d) => mergeDays(d, p.days)); setLessonsDone((l) => mergeLessons(l, p.lessonsDone)); setReview((r) => mergeReview(r, p.review))
    setDetected((d) => d || p.detected)
  }, [])
  // Progression du compte + progression de cet appareil : les compteurs ne reculent jamais.
  const combine = (server, local) => server ? {
    level: server.level || local.level,
    detected: server.detected || local.detected,
    xp: Math.max(server.xp, local.xp),
    learned: Math.max(server.learned, local.learned),
    bestStreak: Math.max(server.bestStreak, local.bestStreak),
    days: mergeDays(server.days, local.days),
    lessonsDone: mergeLessons(server.lessonsDone, local.lessonsDone),
    review: mergeReview(server.review, local.review),
    theme: local.theme,
  } : local
  const signedIn = useCallback(async (data, local) => {
    const merged = combine(data.progress, local)
    applyProgress(merged)
    setAccount({ status: 'user', email: data.user.email, sync: 'saving' })
    try {
      const r = await api.pushProgress(merged)
      lastSynced.current = JSON.stringify({ ...r.progress, theme: merged.theme })
      absorb(r.progress)
      setAccount((a) => ({ ...a, sync: 'saved' }))
    } catch { setAccount((a) => ({ ...a, sync: 'error' })) }
  }, [applyProgress, absorb])

  useEffect(() => {
    let alive = true
    ;(async () => {
      if (!(await api.accountsAvailable())) { alive && setAccount({ status: 'unavailable', email: null, sync: 'idle' }); return }
      try { const me = await api.fetchMe(); if (alive) await signedIn(me, read()) }
      catch { alive && setAccount({ status: 'guest', email: null, sync: 'idle' }) }
    })()
    return () => { alive = false }
  }, [signedIn])

  const snapKey = JSON.stringify(snapshot)
  useEffect(() => {
    if (account.status !== 'user' || snapKey === lastSynced.current) return
    const t = setTimeout(async () => {
      setAccount((a) => ({ ...a, sync: 'saving' }))
      try {
        const sent = JSON.parse(snapKey)
        const r = await api.pushProgress(sent)
        lastSynced.current = JSON.stringify({ ...r.progress, theme: sent.theme })
        absorb(r.progress)
        setAccount((a) => ({ ...a, sync: 'saved' }))
      } catch (e) {
        if (e.status === 401) setAccount({ status: 'guest', email: null, sync: 'idle' })
        else setAccount((a) => ({ ...a, sync: 'error' }))
      }
    }, 1200)
    return () => clearTimeout(t)
  }, [snapKey, account.status, absorb])

  const resetProgress = () => { setLevel('A1'); setDetected(null); setXp(0); setLearned(0); setBestStreak(0); setDays({}); setLessonsDone([]); setReview({}) }
  const accountActions = {
    register: async (email, password) => signedIn(await api.register(email, password, snapshot), snapshot),
    login: async (email, password) => signedIn(await api.login(email, password), snapshot),
    logout: async () => {
      await api.logout().catch(() => {})
      lastSynced.current = null
      resetProgress() // l'appareil peut être partagé : la progression reste sur le compte, pas ici
      setAccount({ status: 'guest', email: null, sync: 'idle' })
    },
    deleteAccount: async (password) => {
      await api.deleteAccount(password)
      lastSynced.current = null
      resetProgress()
      setAccount({ status: 'guest', email: null, sync: 'idle' })
    },
  }

  const addMistake = useCallback((key) => setReview((r) => mistake(r, key)), [])
  const gradeReview = useCallback((key, ok) => setReview((r) => grade(r, key, ok)), [])
  const addXp = useCallback((n) => {
    setXp((x) => x + n)
    setDays((d) => { const k = dayKey(); return cleanDays({ ...d, [k]: (d[k] || 0) + n }) })
  }, [])
  const value = {
    theme, toggleTheme: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
    level, setLevel, detected, setDetected, xp, addXp, days,
    lessonsDone, completeLesson: (id) => setLessonsDone((l) => mergeLessons(l, [id])),
    review, addMistake, gradeReview,
    learned, addLearned: () => setLearned((n) => n + 1),
    bestStreak, reportStreak: (s) => setBestStreak((b) => Math.max(b, s)),
    placementOpen, openPlacement: () => setPlacementOpen(true), closePlacement: () => setPlacementOpen(false),
    account, ...accountActions,
    accountOpen, openAccount: () => setAccountOpen(true), closeAccount: () => setAccountOpen(false),
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export const useApp = () => useContext(Ctx)

export function scrollToId(id) {
  // En mode application, chaque section vit dans un onglet : l'application change d'onglet d'abord.
  if (window.__lfApp) { window.dispatchEvent(new CustomEvent('lf:goto', { detail: id })); return }
  const el = document.getElementById(id)
  if (!el) return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
}
