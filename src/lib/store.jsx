import { createContext, useContext, useEffect, useState, useCallback } from 'react'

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
  const [placementOpen, setPlacementOpen] = useState(false)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.style.colorScheme = theme
  }, [theme])
  useEffect(() => { write({ theme, level, detected, xp, learned, bestStreak }) }, [theme, level, detected, xp, learned, bestStreak])

  const addXp = useCallback((n) => setXp((x) => x + n), [])
  const value = {
    theme, toggleTheme: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
    level, setLevel, detected, setDetected, xp, addXp,
    learned, addLearned: () => setLearned((n) => n + 1),
    bestStreak, reportStreak: (s) => setBestStreak((b) => Math.max(b, s)),
    placementOpen, openPlacement: () => setPlacementOpen(true), closePlacement: () => setPlacementOpen(false),
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export const useApp = () => useContext(Ctx)

export function scrollToId(id) {
  const el = document.getElementById(id)
  if (!el) return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
}
