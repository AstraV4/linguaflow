import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react'
import * as api from './account.js'
import { dayKey, mergeDays, cleanDays, cleanLessons, mergeLessons, cleanIds, mergeIds } from './days.js'
import { cleanReview, mergeReview, mistake, grade } from './review.js'
import { cleanProfile, mergeProfile, goalXp } from './profile.js'
import { cleanLang, cleanLangLevels, mergeLangLevels } from './lang.js'
import { resetToken } from './links.js'
import { track } from './analytics.js'
import { cleanPath, mergePath, SESSIONS_PER_UNIT } from './path.js'
import { bump as bumpQ, claim as claimQ } from './quests.js'
import { setSfxEnabled } from './sfx.js'
import { setSpeechLang } from './speech.js'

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
  const [pronDone, setPronDone] = useState(() => cleanIds(saved.pronDone, 'pron'))
  const [dialoguesDone, setDialoguesDone] = useState(() => cleanIds(saved.dialoguesDone, 'dialogue'))
  const [badgesSeen, setBadgesSeen] = useState(() => cleanIds(saved.badgesSeen, 'badge'))
  const [profile, setProfile] = useState(() => cleanProfile(saved.profile))
  const [lang, setLangState] = useState(() => cleanLang(saved.lang))
  const [langLevels, setLangLevels] = useState(() => cleanLangLevels(saved.langLevels))
  // Parcours : séances terminées par unité et examens de niveau réussis.
  const [path, setPath] = useState(() => cleanPath(saved.path))
  const [placementOpen, setPlacementOpen] = useState(false)
  // Lien « mot de passe oublié » reçu par e-mail : la fenêtre du compte s'ouvre sur le choix du nouveau mot de passe.
  const [resetTok, setResetTok] = useState(resetToken)
  const [accountOpen, setAccountOpen] = useState(!!resetToken)
  // Compte : checking | unavailable | guest | user ; sync : idle | saving | saved | error
  const [account, setAccount] = useState({ status: 'checking', email: null, sync: 'idle' })
  const lastSynced = useRef(null)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.style.colorScheme = theme
  }, [theme])
  useEffect(() => { write({ theme, level, detected, xp, learned, bestStreak, days, lessonsDone, review, pronDone, dialoguesDone, badgesSeen, profile, lang, langLevels, path }) }, [theme, level, detected, xp, learned, bestStreak, days, lessonsDone, review, pronDone, dialoguesDone, badgesSeen, profile, lang, langLevels, path])
  useEffect(() => { setSfxEnabled(profile.sfx) }, [profile.sfx])
  useEffect(() => { setSpeechLang(lang); document.documentElement.lang = 'fr'; document.documentElement.dataset.learn = lang }, [lang])

  /* ---------- Synchronisation de la progression avec le compte ---------- */
  const snapshot = { level, detected, xp, learned, bestStreak, days, lessonsDone, review, pronDone, dialoguesDone, badgesSeen, profile, lang, langLevels, path, theme }
  const applyProgress = useCallback((p) => {
    if (!p) return
    setLevel(p.level); setDetected(p.detected); setXp(p.xp); setLearned(p.learned); setBestStreak(p.bestStreak); setDays(cleanDays(p.days)); setLessonsDone(cleanLessons(p.lessonsDone)); setReview(cleanReview(p.review))
    setPronDone(cleanIds(p.pronDone, 'pron')); setDialoguesDone(cleanIds(p.dialoguesDone, 'dialogue')); setBadgesSeen(cleanIds(p.badgesSeen, 'badge')); setProfile(cleanProfile(p.profile)); setLangState(cleanLang(p.lang)); setLangLevels(cleanLangLevels(p.langLevels)); setPath(cleanPath(p.path))
  }, [])
  // Réponse du serveur : ne fait jamais reculer ce qui a progressé pendant l'envoi.
  const absorb = useCallback((p) => {
    if (!p) return
    setXp((v) => Math.max(v, p.xp)); setLearned((v) => Math.max(v, p.learned)); setBestStreak((v) => Math.max(v, p.bestStreak)); setDays((d) => mergeDays(d, p.days)); setLessonsDone((l) => mergeLessons(l, p.lessonsDone)); setReview((r) => mergeReview(r, p.review))
    setPronDone((l) => mergeIds(l, p.pronDone, 'pron')); setDialoguesDone((l) => mergeIds(l, p.dialoguesDone, 'dialogue')); setBadgesSeen((l) => mergeIds(l, p.badgesSeen, 'badge')); setProfile((pr) => mergeProfile(p.profile, pr)); setLangLevels((v) => mergeLangLevels(p.langLevels, v)); setPath((v) => mergePath(v, p.path))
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
    pronDone: mergeIds(server.pronDone, local.pronDone, 'pron'),
    dialoguesDone: mergeIds(server.dialoguesDone, local.dialoguesDone, 'dialogue'),
    badgesSeen: mergeIds(server.badgesSeen, local.badgesSeen, 'badge'),
    // Avatar et confidentialité : à la connexion, les choix enregistrés sur le compte priment.
    profile: { ...mergeProfile(server.profile, local.profile), ...(server.profile ? { avatar: cleanProfile(server.profile).avatar, hideStats: cleanProfile(server.profile).hideStats } : {}) },
    // Comme le niveau : à la connexion, la langue et les niveaux enregistrés sur le compte priment.
    lang: cleanLang(server.lang || local.lang),
    langLevels: mergeLangLevels(local.langLevels, server.langLevels),
    path: mergePath(server.path, local.path),
    theme: local.theme,
  } : local
  const signedIn = useCallback(async (data, local) => {
    const merged = combine(data.progress, local)
    applyProgress(merged)
    setAccount({ status: 'user', email: data.user.email, username: data.user.username || null, admin: data.user.admin === true, sync: 'saving' })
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

  const resetProgress = () => { setLevel('A1'); setDetected(null); setXp(0); setLearned(0); setBestStreak(0); setDays({}); setLessonsDone([]); setReview({}); setPronDone([]); setDialoguesDone([]); setBadgesSeen([]); setProfile(cleanProfile(null)); setLangLevels(cleanLangLevels(null)); setPath(cleanPath(null)) }
  const accountActions = {
    register: async (email, password) => { const d = await api.register(email, password, snapshot); track('signup'); return signedIn(d, snapshot) },
    login: async (email, password) => signedIn(await api.login(email, password), snapshot),
    logout: async () => {
      await api.logout().catch(() => {})
      lastSynced.current = null
      resetProgress() // l'appareil peut être partagé : la progression reste sur le compte, pas ici
      setAccount({ status: 'guest', email: null, sync: 'idle' })
    },
    resetPassword: async (password) => {
      const data = await api.resetPassword(resetTok, password)
      setResetTok(null)
      await signedIn(data, snapshot)
    },
    cancelReset: () => setResetTok(null),
    setUsername: (username) => setAccount((a) => ({ ...a, username })),
    setAccountEmail: (email) => setAccount((a) => ({ ...a, email })),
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
  // Niveau et test de niveau de la langue en cours (l'anglais garde les champs historiques).
  const cur = lang === 'en' ? { level, detected } : langLevels[lang]
  const setCurLevel = useCallback((l) => {
    if (lang === 'en') setLevel(l)
    else setLangLevels((v) => cleanLangLevels({ ...v, [lang]: { ...v[lang], level: l } }))
  }, [lang])
  const setCurDetected = useCallback((d) => {
    if (d) track('placement')
    if (lang === 'en') setDetected(d)
    else setLangLevels((v) => cleanLangLevels({ ...v, [lang]: { ...v[lang], detected: d } }))
  }, [lang])
  const value = {
    lang, setLang: (l) => setLangState(cleanLang(l)), langLevels, detectedEn: detected,
    path,
    completeSession: (unitId, n) => { track('lesson'); setPath((p) => cleanPath({ ...p, done: { ...p.done, [unitId]: Math.min(SESSIONS_PER_UNIT, Math.max(p.done[unitId] || 0, n + 1)) } })) },
    passExam: (lg, lvl) => setPath((p) => cleanPath({ ...p, exams: [...p.exams, `${lg}-${lvl}`] })),
    completeStory: (id) => setPath((p) => cleanPath({ ...p, done: { ...p.done, [id]: 1 } })),
    saveMock: (lg, lvl, score) => setPath((p) => cleanPath({ ...p, mocks: { ...p.mocks, [`${lg}-${lvl}`]: Math.max(p.mocks[`${lg}-${lvl}`] || 0, score) } })),
    theme, toggleTheme: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')),
    level: cur.level, setLevel: setCurLevel, detected: cur.detected, setDetected: setCurDetected, xp, addXp, days,
    lessonsDone, completeLesson: (id) => { track('lesson'); setLessonsDone((l) => mergeLessons(l, [id])) },
    review, addMistake, gradeReview,
    pronDone, completePron: (id) => { track('pron'); setPronDone((l) => mergeIds(l, [id], 'pron')) },
    dialoguesDone, completeDialogue: (id) => { track('dialogue'); setDialoguesDone((l) => mergeIds(l, [id], 'dialogue')) },
    profile, updateProfile: (patch) => setProfile((p) => cleanProfile({ ...p, ...patch })),
    addStars: (n) => n > 0 && setProfile((p) => cleanProfile({ ...p, starsEarned: p.starsEarned + n })),
    // Quêtes du jour : compteurs (séances, combo…) et récompenses récupérées.
    bumpQuest: (metric, n = 1) => setProfile((p) => cleanProfile({ ...p, quests: bumpQ(p.quests, metric, n) })),
    claimQuest: (id, stars) => setProfile((p) => {
      const q = cleanProfile(p).quests
      if (q.claimed.includes(id) && q.day === dayKey()) return p
      return cleanProfile({ ...p, quests: claimQ(p.quests, id), starsEarned: p.starsEarned + stars })
    }), dailyGoal: goalXp(profile),
    badgesSeen, markBadges: (ids) => setBadgesSeen((l) => mergeIds(l, ids, 'badge')),
    learned, addLearned: () => { track('flashcard'); setLearned((n) => n + 1) },
    bestStreak, reportStreak: (s) => setBestStreak((b) => Math.max(b, s)),
    placementOpen, openPlacement: () => setPlacementOpen(true), closePlacement: () => setPlacementOpen(false),
    account, ...accountActions, resetToken: resetTok,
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
