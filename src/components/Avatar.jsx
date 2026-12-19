// Avatar complet : fond, cadre et Flo habillé (pelage, chapeau, tenue). Dessins originaux de LinguaFlow.
import { useId } from 'react'
import Mascot from './Mascot.jsx'
import { cleanAvatar } from '../lib/avatar.js'

function Background({ bg, id }) {
  if (bg === 'sky') return <><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#7DD3FC" /><stop offset="1" stopColor="#E0F2FE" /></linearGradient></defs><rect width="100" height="100" fill={`url(#${id})`} /><g fill="#fff" opacity=".9"><ellipse cx="24" cy="26" rx="12" ry="5" /><ellipse cx="72" cy="18" rx="10" ry="4" /></g></>
  if (bg === 'sunset') return <><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#F97316" /><stop offset=".6" stopColor="#F472B6" /><stop offset="1" stopColor="#7C3AED" /></linearGradient></defs><rect width="100" height="100" fill={`url(#${id})`} /><circle cx="50" cy="70" r="18" fill="#FDE68A" opacity=".85" /></>
  if (bg === 'beach') return <><rect width="100" height="100" fill="#7DD3FC" /><rect y="58" width="100" height="16" fill="#0EA5E9" /><rect y="74" width="100" height="26" fill="#FDE68A" /><circle cx="80" cy="20" r="9" fill="#FACC15" /></>
  if (bg === 'mountains') return <><rect width="100" height="100" fill="#BAE6FD" /><path d="M0 80 L28 40 L46 64 L66 30 L100 76 L100 100 L0 100 Z" fill="#64748B" /><path d="M66 30 L58 42 L66 40 L74 42 Z M28 40 L22 49 L28 47 L34 49 Z" fill="#fff" /><rect y="86" width="100" height="14" fill="#22C55E" /></>
  if (bg === 'city') return <><rect width="100" height="100" fill="#1E1B4B" /><circle cx="78" cy="18" r="7" fill="#FEF3C7" />{[[6, 52, 14], [22, 40, 12], [36, 58, 16], [54, 34, 14], [70, 48, 12], [84, 60, 14]].map(([x, y, w], i) => <rect key={i} x={x} y={y} width={w} height={100 - y} fill="#312E81" />)}{[[10, 60], [26, 48], [58, 42], [74, 56], [40, 66]].map(([x, y], i) => <rect key={i} x={x} y={y} width="3" height="3" fill="#FDE68A" />)}</>
  if (bg === 'space') return <><rect width="100" height="100" fill="#0B1026" />{[[12, 14], [30, 30], [70, 12], [86, 34], [50, 22], [18, 70], [84, 74], [62, 86]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 ? 0.9 : 1.6} fill="#fff" />)}<circle cx="80" cy="24" r="8" fill="#A78BFA" /><ellipse cx="80" cy="24" rx="13" ry="3" fill="none" stroke="#C4B5FD" strokeWidth="1.2" /></>
  if (bg === 'uk') return <><rect width="100" height="100" fill="#012169" /><path d="M0 0 L100 100 M100 0 L0 100" stroke="#fff" strokeWidth="14" /><path d="M0 0 L100 100 M100 0 L0 100" stroke="#C8102E" strokeWidth="5" /><path d="M50 0 V100 M0 50 H100" stroke="#fff" strokeWidth="22" /><path d="M50 0 V100 M0 50 H100" stroke="#C8102E" strokeWidth="13" /></>
  if (bg === 'es') return <><rect width="100" height="100" fill="#AA151B" /><rect y="25" width="100" height="50" fill="#F1BF00" /></>
  return null
}

const FRAMES = {
  ring: 'ring-4 ring-indigo-500',
  leaves: 'ring-4 ring-emerald-500 ring-offset-2 ring-offset-emerald-300',
  rainbow: 'p-[4px] bg-[conic-gradient(#ef4444,#f59e0b,#eab308,#22c55e,#06b6d4,#6366f1,#a855f7,#ef4444)]',
  gold: 'p-[4px] bg-gradient-to-br from-amber-200 via-amber-500 to-amber-700 shadow-[0_0_18px_rgba(245,158,11,.55)]',
  fire: 'p-[4px] bg-gradient-to-t from-red-600 via-orange-500 to-yellow-300 shadow-[0_0_18px_rgba(249,115,22,.6)]',
}

/** size : classe de taille (h/w). mood : humeur de Flo. */
export default function Avatar({ avatar, size = 'h-24 w-24', mood = 'happy', animate = true, title = 'Avatar' }) {
  const a = cleanAvatar(avatar)
  const id = useId().replace(/:/g, '')
  const frame = FRAMES[a.frame]
  const padded = a.frame === 'rainbow' || a.frame === 'gold' || a.frame === 'fire'
  return (
    <span className={`relative inline-flex shrink-0 items-center justify-center rounded-full ${size} ${frame || ''}`} role="img" aria-label={title}>
      <span className={`relative flex h-full w-full items-end justify-center overflow-hidden rounded-full ${a.bg === 'none' ? 'bg-gradient-to-br from-indigo-500/25 to-cyan-500/25' : ''} ${padded ? '' : ''}`}>
        {a.bg !== 'none' && <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden preserveAspectRatio="xMidYMid slice"><Background bg={a.bg} id={`bg${id}`} /></svg>}
        <Mascot mood={mood} fur={a.fur} acc={a.acc} outfit={a.outfit} animate={animate} className="relative h-[96%] w-[84%] translate-y-[6%]" title={title} />
      </span>
    </span>
  )
}
