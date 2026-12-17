import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform, useInView, animate } from 'framer-motion'

export const spring = { type: 'spring', stiffness: 380, damping: 30 }
export const softSpring = { type: 'spring', stiffness: 160, damping: 20 }

/* Logo vectoriel : deux ondes qui se croisent (flow) dans une bulle de dialogue */
export function Logo({ className = 'h-9 w-9' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="lg-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6366F1" /><stop offset=".6" stopColor="#06B6D4" /><stop offset="1" stopColor="#10B981" />
        </linearGradient>
      </defs>
      <path d="M8 4h24a6 6 0 0 1 6 6v15a6 6 0 0 1-6 6H17l-7.5 6.2c-.7.6-1.5.1-1.5-.7V31a6 6 0 0 1-6-6V10a6 6 0 0 1 6-6Z" fill="url(#lg-a)" />
      <motion.path d="M9 19c3-6 6-6 9 0s6 6 9 0 4-4 5-3" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4, ease: 'easeInOut', delay: .2 }} />
      <circle cx="31" cy="12" r="2" fill="#fff" opacity=".9" />
    </svg>
  )
}

/* Bouton magnétique : suit légèrement le curseur */
export function Magnetic({ children, strength = 0.35, className = '' }) {
  const ref = useRef(null)
  const x = useMotionValue(0), y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 250, damping: 15, mass: .4 }), sy = useSpring(y, { stiffness: 250, damping: 15, mass: .4 })
  const move = (e) => {
    if (e.pointerType !== 'mouse') return
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - r.left - r.width / 2) * strength)
    y.set((e.clientY - r.top - r.height / 2) * strength)
  }
  return (
    <motion.div ref={ref} onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0) }} style={{ x: sx, y: sy }} className={`inline-flex ${className}`}>
      {children}
    </motion.div>
  )
}

export function Button({ children, variant = 'primary', className = '', ...p }) {
  const base = 'shine inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl px-5 py-3 text-[15px] font-semibold transition-colors disabled:opacity-50 disabled:pointer-events-none'
  const v = {
    primary: 'text-white bg-gradient-to-r from-indigo-500 via-indigo-500 to-cyan-500 shadow-[0_10px_30px_-10px_rgba(99,102,241,.8)] hover:shadow-[0_14px_40px_-10px_rgba(6,182,212,.7)]',
    ghost: 'glass text-fg hover:bg-card/10',
    success: 'text-white bg-emerald-500 shadow-[0_10px_30px_-10px_rgba(16,185,129,.8)]',
  }[variant]
  return (
    <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }} transition={spring} className={`${base} ${v} ${className}`} {...p}>
      {children}
    </motion.button>
  )
}

/* Carte qui s'incline selon le curseur */
export function Tilt({ children, className = '', max = 10, glare = true, style }) {
  const ref = useRef(null)
  const px = useMotionValue(0.5), py = useMotionValue(0.5)
  const rx = useSpring(useTransform(py, [0, 1], [max, -max]), softSpring)
  const ry = useSpring(useTransform(px, [0, 1], [-max, max]), softSpring)
  const gx = useTransform(px, (v) => `${v * 100}%`), gy = useTransform(py, (v) => `${v * 100}%`)
  const glareBg = useTransform([gx, gy], ([a, b]) => `radial-gradient(circle at ${a} ${b}, rgba(255,255,255,.18), transparent 55%)`)
  const onMove = (e) => {
    if (e.pointerType !== 'mouse') return
    const r = ref.current.getBoundingClientRect()
    px.set((e.clientX - r.left) / r.width); py.set((e.clientY - r.top) / r.height)
  }
  return (
    <div className="persp" style={style}>
      <motion.div ref={ref} onPointerMove={onMove} onPointerLeave={() => { px.set(.5); py.set(.5) }}
        style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }} className={`relative ${className}`}>
        {children}
        {glare && <motion.div aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit]" style={{ background: glareBg }} />}
      </motion.div>
    </div>
  )
}

/* Révélation au scroll, avec décalage */
export function Reveal({ children, delay = 0, y = 28, className = '', as = 'div' }) {
  const M = motion[as]
  return (
    <M initial={{ opacity: 0, y, filter: 'blur(8px)' }} whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-60px' }} transition={{ duration: .8, delay, ease: [.16, 1, .3, 1] }} className={className}>
      {children}
    </M>
  )
}
export const staggerParent = { hidden: {}, show: { transition: { staggerChildren: .08, delayChildren: .05 } } }
export const staggerChild = { hidden: { opacity: 0, y: 24, scale: .98 }, show: { opacity: 1, y: 0, scale: 1, transition: { duration: .7, ease: [.16, 1, .3, 1] } } }

/* Compteur animé */
export function Counter({ to, suffix = '', className = '', duration = 1.6 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!inView) return
    const c = animate(0, to, { duration, ease: [.16, 1, .3, 1], onUpdate: (n) => setV(Math.round(n)) })
    return () => c.stop()
  }, [inView, to, duration])
  return <span ref={ref} className={`tabular-nums ${className}`}>{v.toLocaleString('fr-FR')}{suffix}</span>
}

/* Barre de progression liquide (vague animée) */
export function LiquidBar({ value, className = 'h-3', color = 'from-indigo-500 via-cyan-500 to-emerald-500' }) {
  return (
    <div className={`relative w-full overflow-hidden rounded-full bg-line/10 ${className}`} role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
      <motion.div className={`absolute inset-y-0 left-0 overflow-hidden rounded-full bg-gradient-to-r ${color}`}
        initial={false} animate={{ width: `${Math.max(0, Math.min(100, value))}%` }} transition={{ type: 'spring', stiffness: 90, damping: 18 }}>
        <svg className="wave absolute -top-1 left-0 h-[140%] w-[200%] opacity-40" viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden>
          <path d="M0 10 Q 12.5 2 25 10 T 50 10 T 75 10 T 100 10 T 125 10 T 150 10 T 175 10 T 200 10 V20 H0Z" fill="white" />
        </svg>
        <div className="absolute inset-0 bg-gradient-to-b from-white/30 to-transparent" />
      </motion.div>
    </div>
  )
}

export function SectionHead({ eyebrow, title, sub, icon: Icon, center = true }) {
  return (
    <div className={`mb-12 max-w-2xl ${center ? 'mx-auto text-center' : ''}`}>
      <Reveal><span className="eyebrow">{Icon && <Icon size={14} className="text-cyan-500" />}{eyebrow}</span></Reveal>
      <Reveal delay={.06}><h2 className="mt-4 text-[34px] font-extrabold leading-[1.05] sm:text-5xl">{title}</h2></Reveal>
      {sub && <Reveal delay={.12}><p className="mt-4 text-[17px] leading-relaxed text-muted">{sub}</p></Reveal>}
    </div>
  )
}

/* Secousse en cas d'erreur */
export const shake = { x: [0, -10, 10, -8, 8, -4, 4, 0], transition: { duration: .5 } }
