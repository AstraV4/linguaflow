// Tableau de bord administrateur (/admin) : audience anonyme, comptes, apprentissage, amis.
// Accès réservé aux adresses listées dans ADMIN_EMAILS (contrôlé par le serveur).
import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, RefreshCw, Users, Eye, Clock, Smartphone, UserPlus, Activity, TrendingUp, TrendingDown, Minus, Table2, ShieldCheck, Loader2, Lock } from 'lucide-react'
import { useApp } from '../lib/store.jsx'
import { Logo } from './ui.jsx'

/* Palette (méthode de visualisation validée : bleu = série 1, orange = série 2 ; séquentiel bleu). */
const PAL = {
  light: { s1: '#257de0', s2: '#f47230', grid: 'rgba(15,23,42,.08)', seq: ['#cce3fd', '#9dc8f7', '#6aabf1', '#338ced', '#2370cd', '#1757ac', '#0e3d7e'] },
  dark: { s1: '#338ced', s2: '#e76624', grid: 'rgba(255,255,255,.08)', seq: ['#0e3d7e', '#1757ac', '#2370cd', '#257de0', '#338ced', '#6aabf1', '#9dc8f7'] },
}
const nf = new Intl.NumberFormat('fr-FR')
const fmt = (n) => nf.format(Math.round(n || 0))
const fmtDur = (s) => { s = Math.round(s || 0); if (s < 60) return `${s} s`; const m = Math.floor(s / 60); if (m < 60) return `${m} min ${String(s % 60).padStart(2, '0')}`; return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` }
const dLabel = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
const LABELS = {
  section: { accueil: 'Accueil', parcours: 'Parcours', cours: 'Cours', prononciation: 'Prononciation', labo: 'Entraînement', dialogues: 'Dialogues', 'faux-amis': 'Faux amis', methode: 'Méthode', progression: 'Progression', amis: 'Amis', faq: 'FAQ', 'app-home': 'Appli · Accueil', 'app-cours': 'Appli · Cours', 'app-train': 'Appli · S’entraîner', 'app-review': 'Appli · Révision', 'app-profile': 'Appli · Profil' },
  learn_lang: { en: '🇬🇧 Anglais', es: '🇪🇸 Espagnol' },
  event: { lesson: 'Leçons validées', pron: 'Leçons de prononciation', dialogue: 'Dialogues compris', placement: 'Tests de niveau', coach: 'Messages au coach IA', duel: 'Duels joués', flashcard: 'Flashcards maîtrisées', quiz: 'Réponses au quiz', review: 'Révisions faites', share: 'Invitations partagées', install_prompt: 'Propositions d’installation', signup: 'Inscriptions', push_on: 'Rappels activés' },
  goals: { travel: '✈️ Voyager', work: '💼 Travail', study: '🎓 Études', culture: '🎬 Culture', other: '💡 Plaisir' },
}
const lab = (kind, k) => LABELS[kind]?.[k] ?? k

/* ---------- Pièces ---------- */
function Delta({ now, before }) {
  if (!before) return <span className="text-xs text-muted">—</span>
  const p = Math.round(((now - before) / before) * 100)
  const I = p > 0 ? TrendingUp : p < 0 ? TrendingDown : Minus
  return <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted"><I size={13} aria-hidden />{p > 0 ? '+' : ''}{p} % vs période précédente</span>
}
function Tile({ icon: Icon, label, value, sub, children }) {
  return (
    <div className="glass rounded-3xl p-4">
      <p className="flex items-center gap-2 text-sm font-semibold text-muted"><Icon size={16} aria-hidden />{label}</p>
      <p className="mt-1 font-display text-3xl font-extrabold tabular-nums">{value}</p>
      {sub && <p className="text-xs text-muted">{sub}</p>}
      {children}
    </div>
  )
}
function Card({ title, sub, children, className = '' }) {
  return (
    <section className={`glass rounded-3xl p-5 ${className}`}>
      <h2 className="font-display text-lg font-bold">{title}</h2>
      {sub && <p className="text-xs text-muted">{sub}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}

/* Courbes quotidiennes : un seul axe, réticule et infobulle au survol, étiquettes en bout de ligne. */
function LineChart({ dates, series, pal }) {
  const [hover, setHover] = useState(null)
  const W = 720, H = 240, L = 40, R = 86, T = 12, B = 26
  const max = Math.max(1, ...series.flatMap((s) => s.values))
  const nice = (() => { const p = 10 ** Math.floor(Math.log10(max)); return Math.ceil(max / p) * p })()
  const x = (i) => L + (dates.length < 2 ? 0 : (i / (dates.length - 1)) * (W - L - R))
  const y = (v) => T + (1 - v / nice) * (H - T - B)
  const ticks = [0, nice / 2, nice]
  const step = Math.ceil(dates.length / 6)
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const px = ((e.clientX - r.left) / r.width) * W
    const i = Math.round(((px - L) / (W - L - R)) * (dates.length - 1))
    setHover(Math.max(0, Math.min(dates.length - 1, i)))
  }
  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full touch-none" role="img" aria-label="Courbe quotidienne" onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke={pal.grid} />
            <text x={L - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="currentColor" opacity=".6">{fmt(t)}</text>
          </g>
        ))}
        {dates.map((d, i) => (i % step === 0 || i === dates.length - 1) && (
          <text key={d} x={x(i)} y={H - 6} textAnchor="middle" fontSize="11" fill="currentColor" opacity=".6">{dLabel(d)}</text>
        ))}
        {series.map((s) => (
          <g key={s.name}>
            <path d={s.values.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join('')} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            <text x={x(dates.length - 1) + 8} y={y(s.values.at(-1)) + 4} fontSize="12" fontWeight="600" fill="currentColor">{s.name}</text>
          </g>
        ))}
        {hover != null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={T} y2={H - B} stroke="currentColor" opacity=".25" />
            {series.map((s) => <circle key={s.name} cx={x(hover)} cy={y(s.values[hover])} r="4.5" fill={s.color} stroke="var(--tw-bg, #fff)" strokeWidth="2" />)}
          </g>
        )}
      </svg>
      {hover != null && (
        <div className="pointer-events-none absolute top-2 rounded-xl border border-line/15 bg-bg/95 px-3 py-2 text-xs shadow-xl" style={{ left: `${Math.min(70, (x(hover) / W) * 100)}%` }}>
          <p className="font-semibold">{dLabel(dates[hover])}</p>
          {series.map((s) => <p key={s.name} className="flex items-center gap-2"><span className="h-2 w-2 rounded-full" style={{ background: s.color }} />{s.name} : <b className="tabular-nums">{fmt(s.values[hover])}</b></p>)}
        </div>
      )}
    </div>
  )
}

/* Barres verticales quotidiennes (une série). */
function Bars({ dates, values, color, unit = '' }) {
  const [hover, setHover] = useState(null)
  const max = Math.max(1, ...values)
  return (
    <div className="relative">
      <div className="flex h-32 items-end gap-[2px]" onPointerLeave={() => setHover(null)}>
        {values.map((v, i) => (
          <div key={dates[i]} className="flex h-full flex-1 items-end" onPointerEnter={() => setHover(i)}>
            <div className="w-full rounded-t-[4px]" style={{ height: `${Math.max(v ? 3 : 0, (v / max) * 100)}%`, background: color, opacity: hover == null || hover === i ? 1 : 0.55 }} />
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[11px] text-muted"><span>{dLabel(dates[0])}</span><span>{dLabel(dates.at(-1))}</span></div>
      {hover != null && <p className="absolute right-0 top-0 rounded-lg bg-bg/95 px-2 py-1 text-xs shadow">{dLabel(dates[hover])} : <b>{unit === 's' ? fmtDur(values[hover]) : fmt(values[hover])}</b></p>}
    </div>
  )
}

/* Répartition : barres horizontales triées, valeur et part en texte. */
function HBars({ items, kind, color, limit = 8 }) {
  const total = items.reduce((n, x) => n + x.v, 0)
  if (!total) return <p className="text-sm text-muted">Pas encore de données sur la période.</p>
  const shown = items.slice(0, limit)
  const rest = items.slice(limit).reduce((n, x) => n + x.v, 0)
  const list = rest ? [...shown, { k: 'Autres', v: rest, other: true }] : shown
  const max = Math.max(...list.map((x) => x.v))
  return (
    <ul className="grid gap-2">
      {list.map((x) => (
        <li key={x.k} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 text-sm" title={`${lab(kind, x.k)} : ${fmt(x.v)}`}>
          <span className="truncate">{x.other ? x.k : lab(kind, x.k)}</span>
          <span className="tabular-nums text-muted">{fmt(x.v)} · {Math.round((x.v / total) * 100)} %</span>
          <span className="col-span-2 mt-0.5 h-2 overflow-hidden rounded-full bg-line/10"><span className="block h-full rounded-full" style={{ width: `${(x.v / max) * 100}%`, background: color }} /></span>
        </li>
      ))}
    </ul>
  )
}

/* Heures de visite : 24 cases sur une rampe séquentielle bleue. */
function Hours({ items, pal }) {
  const by = Object.fromEntries(items.map((x) => [x.k, x.v]))
  const vals = Array.from({ length: 24 }, (_, h) => by[String(h)] || 0)
  const max = Math.max(1, ...vals)
  const [hover, setHover] = useState(null)
  return (
    <div>
      <div className="grid grid-cols-12 gap-1 sm:[grid-template-columns:repeat(24,minmax(0,1fr))]" onPointerLeave={() => setHover(null)}>
        {vals.map((v, h) => {
          const step = v ? Math.min(pal.seq.length - 1, Math.floor((v / max) * (pal.seq.length - 1)) ) : -1
          return (
            <div key={h} onPointerEnter={() => setHover(h)} className="flex flex-col items-center gap-1" title={`${h} h : ${fmt(v)} visites`}>
              <span className="h-9 w-full rounded-md border border-line/10" style={{ background: step >= 0 ? pal.seq[step] : 'transparent' }} />
              <span className="text-[10px] text-muted">{h}h</span>
            </div>
          )
        })}
      </div>
      <p className="mt-2 min-h-[20px] text-xs text-muted">{hover != null ? `${hover} h – ${hover + 1} h : ${fmt(vals[hover])} visites` : 'Plus la case est foncée, plus il y a de visites à cette heure (heure de Paris).'}</p>
    </div>
  )
}

/* ---------- Page ---------- */
export default function AdminDashboard() {
  const { account, theme, openAccount } = useApp()
  const pal = PAL[theme === 'dark' ? 'dark' : 'light']
  const [days, setDays] = useState(30)
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [table, setTable] = useState(false)
  const load = async () => {
    setLoading(true)
    try {
      const r = await fetch(`/api/admin/stats?days=${days}`, { credentials: 'same-origin' })
      if (r.status === 401) { setError('login'); return }
      if (r.status === 403) { setError('forbidden'); return }
      if (!r.ok) throw new Error()
      setData(await r.json()); setError(null)
    } catch { setError('network') } finally { setLoading(false) }
  }
  useEffect(() => { if (account.status === 'user') load(); else if (account.status === 'guest') setError('login') }, [account.status, days]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { document.title = 'Tableau de bord · LinguaFlow' }, [])

  const d = data
  const sv = (k) => (d ? d.dates.map((x) => d.series[k]?.[x] || 0) : [])
  const signupVals = useMemo(() => (d ? d.dates.map((x) => d.signups.find((s) => s.day === x)?.n || 0) : []), [d])
  const avgTime = d && d.total.time_sessions ? d.total.time / d.total.time_sessions : 0
  const prevAvg = d && d.prev.time_sessions ? d.prev.time / d.prev.time_sessions : 0

  const Shell = ({ children }) => (
    <div className="min-h-[100dvh] bg-bg text-fg">
      <header className="sticky top-0 z-10 border-b border-line/10 bg-bg/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
          <a href="/" className="flex h-11 items-center gap-2 rounded-xl pr-2 text-sm font-semibold text-muted hover:text-fg"><ArrowLeft size={17} />Site</a>
          <span className="flex items-center gap-2 font-display text-lg font-extrabold"><Logo className="h-7 w-7" />Tableau de bord</span>
          {d && (
            <div className="ml-auto flex items-center gap-2">
              <div role="radiogroup" aria-label="Période" className="flex rounded-2xl border border-line/10 p-1">
                {[[7, '7 j'], [30, '30 j'], [90, '90 j'], [365, '12 mois']].map(([n, l]) => (
                  <button key={n} type="button" role="radio" aria-checked={days === n} onClick={() => setDays(n)}
                    className={`min-h-[36px] rounded-xl px-3 text-sm font-semibold ${days === n ? 'bg-indigo-500 text-white' : 'text-muted hover:text-fg'}`}>{l}</button>
                ))}
              </div>
              <button type="button" onClick={load} aria-label="Actualiser" className="flex h-11 w-11 items-center justify-center rounded-xl border border-line/10 hover:bg-line/5"><RefreshCw size={17} className={loading ? 'animate-spin' : ''} /></button>
            </div>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  )

  if (account.status === 'checking' || (!d && !error)) return <Shell><p className="flex items-center gap-2 text-muted"><Loader2 size={18} className="animate-spin" />Chargement…</p></Shell>
  if (error === 'login' || error === 'forbidden') {
    return (
      <Shell>
        <div className="glass mx-auto max-w-md rounded-3xl p-8 text-center">
          <Lock className="mx-auto text-indigo-500" />
          <p className="mt-3 font-display text-xl font-bold">{error === 'login' ? 'Connecte-toi avec ton compte administrateur' : 'Accès réservé'}</p>
          <p className="mt-2 text-sm text-muted">{error === 'login' ? 'Le tableau de bord est réservé aux adresses autorisées.' : 'Ce compte n’est pas autorisé. Ajoute son adresse e-mail à la variable ADMIN_EMAILS sur Railway.'}</p>
          {error === 'login' && <button type="button" onClick={openAccount} className="mt-5 min-h-[44px] rounded-2xl bg-indigo-500 px-5 font-semibold text-white">Se connecter</button>}
        </div>
      </Shell>
    )
  }
  if (error === 'network' && !d) return <Shell><p role="alert" className="text-rose-600">Impossible de charger les statistiques. <button type="button" onClick={load} className="underline">Réessayer</button></p></Shell>

  const L = d.learn
  return (
    <Shell>
      <p className="mb-4 text-sm text-muted">Du {dLabel(d.period.start)} au {dLabel(d.period.end)} · comparaison avec les {d.period.days} jours précédents.</p>

      {/* Indicateurs clés */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile icon={Users} label="Visiteurs" value={fmt(d.total.visitors)} sub="uniques par jour, additionnés"><Delta now={d.total.visitors} before={d.prev.visitors} /></Tile>
        <Tile icon={Eye} label="Visites" value={fmt(d.total.views)} sub={`${d.total.visitors ? (d.total.views / d.total.visitors).toFixed(1).replace('.', ',') : 0} par visiteur`}><Delta now={d.total.views} before={d.prev.views} /></Tile>
        <Tile icon={Clock} label="Temps moyen à l’écran" value={fmtDur(avgTime)} sub={`${fmtDur(d.total.time)} au total`}><Delta now={avgTime} before={prevAvg} /></Tile>
        <Tile icon={Smartphone} label="Écran d’accueil" value={fmt(d.total.installs || 0)} sub={`installations · ${fmt(d.total.installed_users || 0)} visiteurs depuis l’icône`}><Delta now={d.total.installs} before={d.prev.installs} /></Tile>
        <Tile icon={UserPlus} label="Inscriptions" value={fmt(d.users.new_period)} sub={`${fmt(d.users.total)} comptes au total`} />
        <Tile icon={Activity} label="Comptes actifs" value={fmt(d.active.d7)} sub={`7 derniers jours · ${fmt(d.active.d1)} aujourd’hui · ${fmt(d.active.d30)} sur 30 j`} />
        <Tile icon={Users} label="Nouveaux visiteurs" value={fmt(d.total.new_visitors || 0)} sub={`${fmt(d.total.returning || 0)} visiteurs qui reviennent`} />
        <Tile icon={Users} label="Amis et duels" value={fmt(d.social.friendships)} sub={`amitiés · ${fmt(d.social.duels_period)} duels sur la période`} />
      </div>

      {/* Audience quotidienne */}
      <Card title="Audience par jour" sub="Visiteurs uniques et visites, heure de Paris" className="mt-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-4 text-xs">
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: pal.s1 }} />Visiteurs</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: pal.s2 }} />Visites</span>
          </div>
          <button type="button" onClick={() => setTable((t) => !t)} aria-pressed={table} className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-2 text-xs font-semibold text-muted hover:text-fg"><Table2 size={14} />{table ? 'Voir la courbe' : 'Voir le tableau'}</button>
        </div>
        {table ? (
          <div className="max-h-72 overflow-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-bg text-left text-xs text-muted"><tr><th className="py-1">Jour</th><th>Visiteurs</th><th>Visites</th><th>Temps</th><th>Inscriptions</th></tr></thead>
              <tbody className="tabular-nums">{d.dates.map((x, i) => <tr key={x} className="border-t border-line/10"><td className="py-1">{dLabel(x)}</td><td>{fmt(sv('visitors')[i])}</td><td>{fmt(sv('views')[i])}</td><td>{fmtDur(sv('time')[i])}</td><td>{fmt(signupVals[i])}</td></tr>)}</tbody>
            </table>
          </div>
        ) : (
          <LineChart dates={d.dates} pal={pal} series={[{ name: 'Visiteurs', values: sv('visitors'), color: pal.s1 }, { name: 'Visites', values: sv('views'), color: pal.s2 }]} />
        )}
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card title="Temps passé à l’écran par jour"><Bars dates={d.dates} values={sv('time')} color={pal.s1} unit="s" /></Card>
        <Card title="Inscriptions par jour"><Bars dates={d.dates} values={signupVals} color={pal.s1} /></Card>
      </div>

      <Card title="Heures de visite" sub="Répartition des visites sur la journée" className="mt-4"><Hours items={d.dist.hour} pal={pal} /></Card>

      <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card title="Façon d’utiliser LinguaFlow"><HBars items={d.dist.mode} kind="mode" color={pal.s1} /></Card>
        <Card title="Appareils"><HBars items={d.dist.device} kind="device" color={pal.s1} /></Card>
        <Card title="Systèmes"><HBars items={d.dist.os} kind="os" color={pal.s1} /></Card>
        <Card title="Navigateurs"><HBars items={d.dist.browser} kind="browser" color={pal.s1} /></Card>
        <Card title="Provenance" sub="Site d’où vient le visiteur"><HBars items={d.dist.referrer} kind="referrer" color={pal.s1} /></Card>
        <Card title="Langue du navigateur"><HBars items={d.dist.nav_lang} kind="nav_lang" color={pal.s1} /></Card>
        <Card title="Sections les plus vues" className="md:col-span-2 lg:col-span-1"><HBars items={d.dist.section} kind="section" color={pal.s1} limit={10} /></Card>
        <Card title="Langue apprise (visiteurs)"><HBars items={d.dist.learn_lang} kind="learn_lang" color={pal.s1} /></Card>
        <Card title="Actions sur la période"><HBars items={d.dist.event} kind="event" color={pal.s1} limit={13} /></Card>
      </div>

      <h2 className="mb-3 mt-8 font-display text-xl font-extrabold">Apprentissage (comptes)</h2>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile icon={Activity} label="Leçons validées" value={fmt(L.lessons)} sub="toutes langues" />
        <Tile icon={Activity} label="Prononciation" value={fmt(L.pron)} sub="leçons validées" />
        <Tile icon={Activity} label="Dialogues compris" value={fmt(L.dialogues)} />
        <Tile icon={Activity} label="Flashcards maîtrisées" value={fmt(L.learned)} />
        <Tile icon={Activity} label="XP gagnés" value={fmt(L.xp)} sub="par tous les comptes" />
        <Tile icon={Activity} label="Tests de niveau" value={fmt(L.placement)} sub="comptes testés" />
        <Tile icon={Users} label="Pseudos choisis" value={fmt(d.users.with_username)} sub={`sur ${fmt(d.users.total)} comptes`} />
        <Tile icon={Activity} label="Rappels activés" value={fmt(d.push.subscribers)} sub="comptes avec notifications" />
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card title="Langue apprise"><HBars items={Object.entries(L.langs).map(([k, v]) => ({ k, v })).sort((a, b) => b.v - a.v)} kind="learn_lang" color={pal.s1} /></Card>
        <Card title="Niveau du parcours"><HBars items={['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((k) => ({ k, v: L.levels[k] || 0 }))} kind="level" color={pal.s1} /></Card>
        <Card title="Objectif"><HBars items={Object.entries(L.goals).map(([k, v]) => ({ k, v })).sort((a, b) => b.v - a.v)} kind="goals" color={pal.s1} /></Card>
        <Card title="Temps par jour choisi"><HBars items={Object.entries(L.minutes).map(([k, v]) => ({ k: `${k} min`, v })).sort((a, b) => parseInt(a.k) - parseInt(b.k))} kind="minutes" color={pal.s1} /></Card>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile icon={Users} label="Amitiés" value={fmt(d.social.friendships)} sub={`${fmt(d.social.pending)} demandes en attente`} />
        <Tile icon={Activity} label="Duels" value={fmt(d.social.duels)} sub={`${fmt(d.social.duels_done)} terminés`} />
      </div>

      <p className="mt-8 flex items-start gap-2 text-xs text-muted"><ShieldCheck size={15} className="mt-0.5 shrink-0" />Mesure d’audience anonyme : ni cookie de suivi ni adresse IP conservée ; un visiteur est reconnu seulement le jour même (empreinte renouvelée chaque jour). Données agrégées, conservées 13 mois au plus. Les visiteurs uniques sont comptés par jour : un même visiteur venu deux jours compte deux fois.</p>
    </Shell>
  )
}
