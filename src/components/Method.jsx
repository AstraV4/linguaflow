import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { Headphones, BrainCircuit, MessagesSquare, Timer, ShieldAlert, Volume2, Bot, Sparkles } from 'lucide-react'
import { SectionHead, Tilt, staggerParent, staggerChild } from './ui.jsx'
import { speak } from '../lib/speech.js'
import { scrollToId } from '../lib/store.jsx'
import { useLang } from '../lib/useContent.js'

function Card({ children, className = '' }) {
  return (
    <motion.div variants={staggerChild} className={className}>
      <Tilt max={5} className="glass group h-full overflow-hidden rounded-3xl transition-colors hover:border-indigo-500/30">{children}</Tilt>
    </motion.div>
  )
}

function AudioCard() {
  const [on, setOn] = useState(false)
  const L = useLang()
  const line = L.id === 'es' ? '¿Me podría decir cómo llegar a la estación, por favor?' : 'Could you tell me how to get to the station, please?'
  return (
    <div className="relative flex h-full flex-col p-6 sm:p-8">
      <div aria-hidden className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-indigo-500/25 blur-3xl transition-opacity group-hover:opacity-100 opacity-70" />
      <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500 text-white"><Headphones size={22} /></span>
      <h3 className="relative mt-5 text-2xl font-extrabold sm:text-3xl">Immersion audio</h3>
      <p className="relative mt-2 max-w-md text-[16px] text-muted">{L.id === 'es' ? 'Chaque mot, chaque exemple s’écoute avec des voix naturelles d’Espagne. L’oreille s’habitue au rythme de l’espagnol avant même de parler.' : 'Chaque mot, chaque exemple s’écoute en accent américain ou britannique. L’oreille s’habitue au rythme de l’anglais avant même de parler.'}</p>
      <div className="relative mt-auto pt-8">
        <div className="flex h-24 items-end gap-[3px]" aria-hidden>
          {Array.from({ length: 56 }).map((_, k) => {
            const h = 20 + Math.abs(Math.sin(k * .45) * 60) + ((k * 13) % 20)
            return <motion.span key={k} className="flex-1 rounded-full bg-gradient-to-t from-indigo-500 via-cyan-500 to-emerald-400"
              animate={on ? { height: [`${h * .4}%`, `${h}%`, `${h * .6}%`] } : { height: `${h * .55}%` }}
              transition={on ? { duration: .45 + (k % 6) * .07, repeat: Infinity, repeatType: 'mirror' } : { duration: .6 }} />
          })}
        </div>
        <button onClick={() => speak(line, { accent: 'UK', rate: .95, onStart: () => setOn(true), onEnd: () => setOn(false) })}
          className="mt-4 flex w-full items-center gap-3 rounded-2xl border border-line/10 bg-bg/50 p-3 text-left hover:border-indigo-500/40">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-500 text-white"><Volume2 size={17} /></span>
          <span><span className="block text-[15px] font-semibold">“{line}”</span><span className="text-sm text-muted">Pourriez-vous m’indiquer comment aller à la gare ?</span></span>
        </button>
      </div>
    </div>
  )
}

function SrsCard() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  // Courbes d'oubli successives : chaque révision aplatit la pente.
  const W = 320, H = 150
  const reviews = [0, 40, 100, 190, 320]
  const segs = reviews.slice(0, -1).map((x0, i) => {
    const x1 = reviews[i + 1], k = .045 / (i + 1) ** 1.3
    let d = `M${x0} 12`
    for (let x = x0; x <= x1; x += 4) d += ` L${x} ${12 + (H - 30) * (1 - Math.exp(-k * (x - x0)))}`
    return d
  })
  return (
    <div ref={ref} className="relative flex h-full flex-col p-6">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500 text-white"><BrainCircuit size={22} /></span>
      <h3 className="mt-5 text-2xl font-extrabold">Répétition espacée</h3>
      <p className="mt-2 text-[15px] text-muted">On revoit un mot juste avant de l’oublier : J+1, J+3, J+7… Chaque révision ralentit l’oubli (courbe qui s’aplatit).</p>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-5 w-full" aria-label="Courbes d’oubli qui s’aplatissent à chaque révision">
        {[0, 1, 2].map((g) => <line key={g} x1="0" x2={W} y1={12 + g * 60} y2={12 + g * 60} stroke="currentColor" className="text-line/10" strokeDasharray="3 5" />)}
        {segs.map((d, i) => (
          <motion.path key={i} d={d} fill="none" stroke="url(#srs)" strokeWidth="3" strokeLinecap="round"
            initial={{ pathLength: 0 }} animate={inView ? { pathLength: 1 } : {}} transition={{ duration: .7, delay: i * .55, ease: 'easeOut' }} />
        ))}
        {reviews.slice(1, -1).map((x, i) => (
          <motion.g key={x} initial={{ scale: 0, opacity: 0 }} animate={inView ? { scale: 1, opacity: 1 } : {}} transition={{ delay: (i + 1) * .55, type: 'spring' }} style={{ originX: `${x}px`, originY: '12px' }}>
            <circle cx={x} cy="12" r="6" fill="#10B981" /><line x1={x} x2={x} y1="20" y2={H - 16} stroke="#10B981" strokeOpacity=".25" strokeDasharray="2 4" />
            <text x={x} y={H - 5} textAnchor="middle" fontSize="11" fontWeight="600" fill="currentColor" className="text-muted">{['J+1', 'J+3', 'J+7'][i]}</text>
          </motion.g>
        ))}
        <defs><linearGradient id="srs"><stop stopColor="#06B6D4" /><stop offset="1" stopColor="#10B981" /></linearGradient></defs>
      </svg>
      <p className="mt-auto pt-3 text-xs text-muted">Effet d’espacement : Ebbinghaus (1885), confirmé par la méta-analyse de Cepeda et al. (2006).</p>
    </div>
  )
}

const CHAT = [
  { me: true, t: 'Yesterday I have seen a great movie.' },
  { me: false, t: 'Nice! Small fix: with “yesterday”, use the past simple → “I saw a great movie.” What was it about?' },
  { me: true, t: 'I saw a thriller. It was really gripping!' },
  { me: false, t: 'Perfect, and “gripping” is a great word choice.' },
]
function ChatCard() {
  const ref = useRef(null)
  const inView = useInView(ref, { amount: 0.3 })
  // Lecture en boucle, message par message. Pas de `layout` ni d'animation de sortie :
  // cette combinaison figeait l'animation (exemple invisible sur mobile).
  const [n, setN] = useState(CHAT.length)
  const [cycle, setCycle] = useState(0)
  useEffect(() => {
    if (!inView) return
    setN(1)
    const t = setInterval(() => setN((v) => {
      if (v >= CHAT.length + 2) { setCycle((c) => c + 1); return 1 }
      return v + 1
    }), 1500)
    return () => clearInterval(t)
  }, [inView])
  const shown = CHAT.slice(0, Math.min(n, CHAT.length))
  const typing = n < CHAT.length && !CHAT[n].me
  return (
    <div ref={ref} className="relative flex h-full flex-col p-6">
      <div className="flex items-center justify-between">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500 text-white"><MessagesSquare size={22} /></span>
        <button onClick={() => { window.dispatchEvent(new CustomEvent('lf:mode', { detail: 'chat' })); scrollToId('labo') }} className="chip min-h-[36px] bg-emerald-500/15 !px-3 text-emerald-600 hover:bg-emerald-500/25 dark:text-emerald-400">Essayer en vrai →</button>
      </div>
      <h3 className="mt-5 text-2xl font-extrabold">IA conversationnelle</h3>
      <p className="mt-2 text-[15px] text-muted">Jouez des scènes réelles avec Claude : il s’adapte à votre niveau, corrige avec bienveillance et explique la règle en français. Exemple ci-dessous.</p>
      <div className="mt-5 flex min-h-[220px] flex-col justify-end gap-2">
        <div key={cycle} className="flex flex-col gap-2">
          {shown.map((m, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 14, scale: .92 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: .35 }}
              className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm ${m.me ? 'self-end rounded-br-md bg-indigo-500 text-white' : 'self-start rounded-bl-md border border-line/10 bg-bg/60'}`}>
              {!m.me && <Bot size={13} className="mb-0.5 inline text-emerald-500" />} {m.t}
            </motion.div>
          ))}
          {typing && (
            <div aria-hidden className="flex gap-1 self-start rounded-2xl border border-line/10 bg-bg/60 px-3.5 py-3">
              {[0, 1, 2].map((d) => <motion.span key={d} className="h-1.5 w-1.5 rounded-full bg-muted" animate={{ y: [0, -4, 0] }} transition={{ duration: .6, repeat: Infinity, delay: d * .12 }} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Method() {
  const L = useLang()
  return (
    <section id="methode" className="relative py-24 sm:py-32">
      <div className="wrap">
        <SectionHead icon={Sparkles} eyebrow="La méthode" title={<>Trois piliers, <span className="grad-text">une seule habitude</span></>}
          sub="Écouter beaucoup, revoir au bon moment, parler souvent. Le tout en sessions courtes, parce que la régularité compte plus que la durée." />
        <motion.div variants={staggerParent} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-80px' }}
          className="grid auto-rows-[minmax(0,auto)] gap-4 md:grid-cols-3">
          <Card className="md:col-span-2 md:row-span-2"><AudioCard /></Card>
          <Card><SrsCard /></Card>
          <Card><ChatCard /></Card>
          <Card>
            <div className="flex h-full items-start gap-4 p-6">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-400 text-white"><Timer size={22} /></span>
              <div><h3 className="text-xl font-extrabold">Sessions de 5 minutes</h3><p className="mt-1 text-[15px] text-muted">Une leçon tient dans une pause café. Le streak vous aide à revenir chaque jour.</p></div>
            </div>
          </Card>
          <Card className="md:col-span-2">
            <div className="flex h-full flex-col gap-4 p-6 sm:flex-row sm:items-center">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-500 text-white"><ShieldAlert size={22} /></span>
              <div className="flex-1"><h3 className="text-xl font-extrabold">Pensé pour les francophones</h3><p className="mt-1 text-[15px] text-muted">{L.id === 'es' ? 'Faux amis, r roulé, ser ou estar, subjonctif' : 'Faux amis, th, h expiré, present perfect'} : on cible les erreurs que font réellement les francophones.</p></div>
              <div className="flex flex-wrap gap-2 text-sm">
                {(L.id === 'es' ? [['embarazada', 'enceinte'], ['constipado', 'enrhumé'], ['éxito', 'succès']] : [['actually', 'en fait'], ['eventually', 'finalement'], ['library', 'bibliothèque']]).map(([a, b]) => (
                  <span key={a} className="rounded-xl border border-line/10 bg-line/5 px-3 py-1.5"><b>{a}</b> <span className="text-muted">= {b}</span></span>
                ))}
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    </section>
  )
}
