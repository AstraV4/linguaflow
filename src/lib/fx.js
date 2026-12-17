import confetti from 'canvas-confetti'
const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const COLORS = ['#6366F1', '#06B6D4', '#10B981', '#F8FAFC', '#818CF8']

export function burst(el) {
  if (reduced()) return
  let origin = { x: 0.5, y: 0.6 }
  if (el) {
    const r = el.getBoundingClientRect()
    origin = { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight }
  }
  confetti({ particleCount: 70, spread: 75, startVelocity: 38, scalar: 0.9, ticks: 140, origin, colors: COLORS, disableForReducedMotion: true })
}
export function celebrate() {
  if (reduced()) return
  const end = Date.now() + 900
  ;(function frame() {
    confetti({ particleCount: 5, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, colors: COLORS })
    confetti({ particleCount: 5, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, colors: COLORS })
    if (Date.now() < end) requestAnimationFrame(frame)
  })()
  confetti({ particleCount: 140, spread: 110, startVelocity: 45, origin: { y: 0.45 }, colors: COLORS, shapes: ['circle', 'square'] })
}
