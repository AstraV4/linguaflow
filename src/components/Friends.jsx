// Amis : pseudo, invitations (pseudo ou lien), ligue de la semaine et duels de quiz.
import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Users, UserPlus, Share2, Check, X, Loader2, Swords, Trophy, Flame, Medal, AtSign, Clock, ChevronRight, UserMinus, Sparkles, Copy } from 'lucide-react'
import { Button, SectionHead, spring } from './ui.jsx'
import { useApp } from '../lib/store.jsx'
import * as api from '../lib/account.js'
import { LANGS } from '../lib/lang.js'
import { content } from '../data/index.js'
import { floSay, floRight } from '../lib/flo.js'
import { celebrate } from '../lib/fx.js'
import { pendingInvite, clearInvite, inviteLink } from '../lib/links.js'

const plural = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`
const Flag = ({ lang }) => <span aria-label={LANGS[lang]?.label} role="img">{LANGS[lang]?.flag}</span>
const fmtMs = (ms) => (ms == null ? '' : `${Math.round(ms / 1000)} s`)

function useSocial(enabled) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const load = useCallback(async () => {
    try { setData(await api.social()); setError('') } catch (e) { setError(api.errorText(e.code)) }
  }, [])
  useEffect(() => {
    if (!enabled) { setData(null); return }
    load()
    // Rafraîchissement discret : nouvelles demandes, duels joués, XP des amis.
    const t = setInterval(() => { if (document.visibilityState === 'visible') load() }, 60000)
    const v = () => document.visibilityState === 'visible' && load()
    document.addEventListener('visibilitychange', v)
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', v) }
  }, [enabled, load])
  return { data, setData, error, setError, load }
}

/* ---------- Choix du pseudo ---------- */
function UsernameForm({ onDone }) {
  const { setUsername } = useApp()
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    setBusy(true); setError('')
    try { const d = await api.setUsername(name.trim()); setUsername(d.me.username); onDone(d); floSay('cheer', `Enchanté, @${d.me.username} !`) }
    catch (err) { setError(api.errorText(err.code)) }
    finally { setBusy(false) }
  }
  return (
    <form onSubmit={submit} className="glass rounded-3xl p-5 sm:p-6">
      <p className="font-display text-lg font-bold">Choisis ton pseudo</p>
      <p className="mt-1 text-sm text-muted">C’est le seul nom que tes amis verront. Ton e-mail reste privé.</p>
      <label htmlFor="fr-username" className="sr-only">Pseudo</label>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <span className="flex flex-1 items-center gap-2 rounded-2xl border border-line/10 bg-line/[0.03] px-4 focus-within:border-indigo-400">
          <AtSign size={17} className="shrink-0 text-muted" />
          <input id="fr-username" value={name} onChange={(e) => setName(e.target.value)} maxLength={20} autoComplete="nickname" autoCapitalize="off" spellCheck={false}
            placeholder="ex. lea_paris" className="min-h-[48px] w-full bg-transparent text-[16px] outline-none placeholder:text-muted" />
        </span>
        <Button type="submit" disabled={busy || name.trim().length < 3}>{busy ? <Loader2 size={17} className="animate-spin" /> : <><Check size={17} />Valider</>}</Button>
      </div>
      <p className="mt-2 text-xs text-muted">3 à 20 caractères : lettres sans accents, chiffres, point ou tiret bas.</p>
      {error && <p role="alert" className="mt-2 text-sm font-medium text-rose-600 dark:text-rose-400">{error}</p>}
    </form>
  )
}

/* ---------- Ajouter un ami ---------- */
function AddFriend({ me, onData }) {
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState(null)
  const [copied, setCopied] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    const u = name.trim().replace(/^@/, '')
    if (!u || busy) return
    setBusy(true); setMsg(null)
    try {
      const d = await api.friendRequest(u)
      onData(d)
      const friend = d.friends.some((f) => f.username.toLowerCase() === u.toLowerCase())
      setMsg({ ok: true, text: friend ? `Vous êtes maintenant amis avec @${u} !` : `Demande envoyée à @${u}.` })
      setName('')
    } catch (err) { setMsg({ ok: false, text: api.errorText(err.code) }) }
    finally { setBusy(false) }
  }
  const share = async () => {
    const url = inviteLink(me)
    const text = `Rejoins-moi sur LinguaFlow pour apprendre les langues ensemble ! Mon pseudo : @${me}`
    try {
      if (navigator.share) { await navigator.share({ title: 'LinguaFlow', text, url }); return }
    } catch (e) { if (e?.name === 'AbortError') return }
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2500) }
    catch { window.prompt('Copie ce lien et envoie-le à ton ami :', url) }
  }
  return (
    <div className="glass rounded-3xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 text-sm text-muted">Ton pseudo : <b className="break-all text-fg">@{me}</b></p>
        <Button variant="ghost" onClick={share} className="!py-2.5 text-sm">{copied ? <><Copy size={16} />Lien copié</> : <><Share2 size={16} />Inviter un ami</>}</Button>
      </div>
      <form onSubmit={submit} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="fr-add" className="sr-only">Pseudo de ton ami</label>
        <span className="flex flex-1 items-center gap-2 rounded-2xl border border-line/10 bg-line/[0.03] px-4 focus-within:border-indigo-400">
          <AtSign size={17} className="shrink-0 text-muted" />
          <input id="fr-add" value={name} onChange={(e) => setName(e.target.value)} maxLength={21} autoCapitalize="off" spellCheck={false}
            placeholder="Pseudo de ton ami" className="min-h-[48px] w-full bg-transparent text-[16px] outline-none placeholder:text-muted" />
        </span>
        <Button type="submit" disabled={busy || name.trim().length < 3}>{busy ? <Loader2 size={17} className="animate-spin" /> : <><UserPlus size={17} />Ajouter</>}</Button>
      </form>
      {msg && <p role="status" className={`mt-2 text-sm font-medium ${msg.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>{msg.text}</p>}
    </div>
  )
}

/* ---------- Ligue de la semaine ---------- */
function League({ data, onDuel, onRemove }) {
  const rows = [{ ...data.me, isMe: true }, ...data.friends].sort((a, b) => b.weekXp - a.weekXp || a.username.localeCompare(b.username))
  const [open, setOpen] = useState(null)
  const medal = ['🥇', '🥈', '🥉']
  return (
    <div className="glass rounded-3xl p-5 sm:p-6" data-league>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="flex items-center gap-2 font-display text-lg font-bold"><Trophy size={19} className="text-amber-500" />Ligue de la semaine</p>
        <p className="flex items-center gap-1.5 text-xs text-muted"><Clock size={13} />Remise à zéro dans {plural(data.week.daysLeft, 'jour')}</p>
      </div>
      {data.friends.length === 0 && <p className="mt-3 text-sm text-muted">Ajoute un ami pour lancer la compétition : le classement se fait sur les XP gagnés depuis lundi.</p>}
      <ol className="mt-4 grid gap-2">
        {rows.map((r, i) => (
          <li key={r.username || 'me'} className={`rounded-2xl border px-3 py-2.5 ${r.isMe ? 'border-indigo-400/40 bg-indigo-500/10' : 'border-line/10 bg-line/[0.03]'}`}>
            <div className="flex items-center gap-3">
              <span className="w-7 shrink-0 text-center font-display text-lg font-extrabold tabular-nums">{i < 3 && r.weekXp > 0 ? medal[i] : i + 1}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{r.isMe ? 'Toi' : `@${r.username}`}</p>
                <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted">
                  <span><Flag lang={r.lang} /> {r.level}</span>
                  <span className="inline-flex items-center gap-1"><Flame size={12} className="text-orange-500" />{plural(r.streak, 'jour')}</span>
                  <span className="inline-flex items-center gap-1"><Medal size={12} className="text-amber-500" />{plural(r.badges, 'badge')}</span>
                </p>
              </div>
              <span className="shrink-0 text-right"><b className="font-display text-lg tabular-nums">{r.weekXp}</b><span className="block text-[11px] text-muted">XP</span></span>
              {!r.isMe && (
                <button type="button" onClick={() => setOpen(open === r.username ? null : r.username)} aria-expanded={open === r.username} aria-label={`Actions pour @${r.username}`}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted hover:bg-line/5 hover:text-fg">
                  <ChevronRight size={18} className={`transition-transform ${open === r.username ? 'rotate-90' : ''}`} />
                </button>
              )}
            </div>
            {!r.isMe && open === r.username && (
              <div className="mt-2 flex flex-wrap gap-2 border-t border-line/10 pt-2">
                <Button onClick={() => onDuel(r.username)} className="!py-2 text-sm"><Swords size={15} />Défier en duel</Button>
                <button type="button" onClick={() => onRemove(r.username)} className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"><UserMinus size={15} />Retirer</button>
              </div>
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}

/* ---------- Duels : création, partie, liste ---------- */
function DuelSetup({ username, onClose, onStart }) {
  const { lang, level } = useApp()
  const ids = content(lang).LEVEL_IDS
  const [lvl, setLvl] = useState(ids.includes(level) ? level : ids[0])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const go = async () => {
    setBusy(true); setError('')
    try { const { duel } = await api.createDuel(username, lang, lvl); onStart(duel) }
    catch (e) { setError(api.errorText(e.code)); setBusy(false) }
  }
  return (
    <Sheet title={`Défier @${username}`} onClose={onClose}>
      <p className="text-[15px] text-muted">Vous répondez tous les deux aux mêmes 10 questions <Flag lang={lang} /> {LANGS[lang].the}. Le meilleur score gagne ; à égalité, le plus rapide.</p>
      <p className="mt-4 text-sm font-semibold">Niveau du quiz</p>
      <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Niveau du quiz">
        {ids.map((id) => (
          <button key={id} type="button" role="radio" aria-checked={lvl === id} onClick={() => setLvl(id)}
            className={`min-h-[44px] min-w-[52px] rounded-xl border px-3 text-sm font-bold ${lvl === id ? 'border-indigo-400 bg-indigo-500 text-white' : 'border-line/10 bg-line/[0.03]'}`}>{id}</button>
        ))}
      </div>
      {error && <p role="alert" className="mt-3 text-sm font-medium text-rose-600 dark:text-rose-400">{error}</p>}
      <Button onClick={go} disabled={busy} className="mt-5 w-full">{busy ? <Loader2 size={17} className="animate-spin" /> : <><Swords size={17} />Lancer le duel</>}</Button>
    </Sheet>
  )
}

function DuelPlay({ duel, onClose, onDone }) {
  const { addXp } = useApp()
  const [i, setI] = useState(0)
  const [answers, setAnswers] = useState([])
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const t0 = useRef(Date.now())
  const qs = duel.questions || []
  const submit = async (all) => {
    setBusy(true); setError('')
    try {
      const { duel: d } = await api.answerDuel(duel.id, all, Date.now() - t0.current)
      setResult(d); onDone(d)
      const xp = d.myScore * 2
      if (xp) addXp(xp)
      if (d.result === 'win') { celebrate(); floSay('cheer', `Victoire contre @${d.opponent} !`) }
      else if (d.myScore >= d.total * 0.7) floRight(`${d.myScore}/${d.total}, bien joué !`)
    } catch (e) { setError(api.errorText(e.code)) }
    finally { setBusy(false) }
  }
  const pick = (k) => {
    const all = [...answers, k]
    setAnswers(all)
    if (all.length >= qs.length) submit(all)
    else setI(i + 1)
  }
  const q = qs[i]
  return (
    <Sheet title={`Duel contre @${duel.opponent} · ${duel.level}`} onClose={onClose}>
      {!result ? (
        busy ? <p className="flex items-center gap-2 py-8 text-muted"><Loader2 size={18} className="animate-spin" />Calcul du score…</p>
          : error ? (
            <div><p role="alert" className="text-sm font-medium text-rose-600 dark:text-rose-400">{error}</p><Button onClick={() => submit(answers)} className="mt-4 w-full">Réessayer</Button></div>
          ) : q && (
            <div>
              <div className="flex items-center justify-between text-sm text-muted"><span>Question {i + 1} / {qs.length}</span><span className="tabular-nums">{answers.length} répondue{answers.length > 1 ? 's' : ''}</span></div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line/10"><div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 transition-[width]" style={{ width: `${(i / qs.length) * 100}%` }} /></div>
              <p className="mt-5 font-display text-xl font-bold leading-snug">{q.q.split('___').map((part, k, arr) => <span key={k}>{part}{k < arr.length - 1 && <span className="mx-1 inline-block min-w-[3ch] border-b-2 border-indigo-400" />}</span>)}</p>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                {q.options.map((o, k) => (
                  <button key={o} type="button" onClick={() => pick(k)} className="min-h-[52px] rounded-2xl border border-line/10 bg-line/[0.03] px-4 py-3 text-left font-semibold hover:border-indigo-400 hover:bg-indigo-500/10">{o}</button>
                ))}
              </div>
            </div>
          )
      ) : (
        <DuelResult d={result} />
      )}
    </Sheet>
  )
}

function DuelResult({ d }) {
  const title = d.status === 'done' ? { win: '🏆 Victoire !', lose: 'Défaite, de peu ?', draw: 'Égalité parfaite !' }[d.result] : 'Score envoyé !'
  return (
    <div>
      <p className="font-display text-2xl font-extrabold">{title}</p>
      <p className="mt-1 text-[15px] text-muted">
        Toi : <b className="text-fg">{d.myScore}/{d.total}</b> en {fmtMs(d.myMs)}
        {d.status === 'done' ? <> · @{d.opponent} : <b className="text-fg">{d.theirScore}/{d.total}</b> en {fmtMs(d.theirMs)}</> : <> · En attente de @{d.opponent}</>}
      </p>
      <p className="mt-1 text-sm font-semibold text-indigo-600 dark:text-indigo-300">+{d.myScore * 2} XP</p>
      <ol className="mt-4 grid max-h-[40vh] gap-2 overflow-y-auto pr-1">
        {(d.review || []).map((r, k) => {
          const ok = r.mine === r.answer
          return (
            <li key={k} className={`rounded-2xl border px-3 py-2 text-sm ${ok ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-rose-500/30 bg-rose-500/5'}`}>
              <p className="font-semibold">{r.q.replace('___', r.options[r.answer])}</p>
              {!ok && <p className="text-xs text-rose-600 dark:text-rose-400">Ta réponse : {r.mine == null ? '—' : r.options[r.mine]}</p>}
              <p className="text-xs text-muted">{r.why}</p>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function DuelList({ duels, onPlay, onView }) {
  if (!duels.length) return null
  const label = { to_play: 'À toi de jouer', waiting: 'En attente', done: 'Terminé', expired: 'Expiré' }
  return (
    <div className="glass rounded-3xl p-5 sm:p-6">
      <p className="flex items-center gap-2 font-display text-lg font-bold"><Swords size={19} className="text-indigo-500" />Duels</p>
      <ul className="mt-3 grid gap-2">
        {duels.map((d) => (
          <li key={d.id} className="flex items-center gap-3 rounded-2xl border border-line/10 bg-line/[0.03] px-3 py-2.5">
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">@{d.opponent} <span className="text-xs font-normal text-muted"><Flag lang={d.lang} /> {d.level}</span></p>
              <p className="text-xs text-muted">
                {d.status === 'done' ? <>{d.result === 'win' ? '🏆 Gagné' : d.result === 'lose' ? 'Perdu' : 'Égalité'} · {d.myScore}–{d.theirScore}</>
                  : d.status === 'waiting' ? `Ton score : ${d.myScore}/${d.total} · en attente de @${d.opponent}` : label[d.status]}
              </p>
            </div>
            {d.status === 'to_play' ? <Button onClick={() => onPlay(d)} className="!py-2 text-sm">Jouer</Button>
              : d.review ? <button type="button" onClick={() => onView(d)} className="min-h-[44px] rounded-xl px-3 text-sm font-semibold text-indigo-600 hover:bg-indigo-500/10 dark:text-indigo-300">Voir</button> : null}
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ---------- Fenêtre (sheet) ---------- */
function Sheet({ title, onClose, children }) {
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', k) }
  }, [onClose])
  return (
    <motion.div className="fixed inset-0 z-[75] flex items-end justify-center sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="absolute inset-0 bg-[#090D16]/70 backdrop-blur-md" onClick={onClose} aria-hidden />
      <motion.div role="dialog" aria-modal="true" aria-label={title} initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={spring}
        className="relative max-h-[92svh] w-full max-w-lg overflow-y-auto rounded-t-[28px] border border-line/10 bg-bg p-6 shadow-2xl sm:rounded-[28px]">
        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="min-w-0 truncate font-display text-lg font-bold">{title}</p>
          <button type="button" onClick={onClose} aria-label="Fermer" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line/10 hover:bg-line/5"><X size={18} /></button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  )
}

/* ---------- Bloc principal ---------- */
export function FriendsPanel() {
  const { account, openAccount } = useApp()
  const signed = account.status === 'user'
  const { data, setData, error, load } = useSocial(signed)
  const [invite, setInvite] = useState(() => pendingInvite())
  const [setup, setSetup] = useState(null) // pseudo de l'ami à défier
  const [playing, setPlaying] = useState(null)
  const [viewing, setViewing] = useState(null)
  const [busyInvite, setBusyInvite] = useState(false)
  const [inviteMsg, setInviteMsg] = useState('')

  if (account.status === 'unavailable' || account.status === 'checking') return null
  if (!signed) {
    return (
      <div className="glass rounded-3xl p-6 text-center">
        <Users className="mx-auto text-indigo-500" />
        <p className="mt-3 font-display text-xl font-bold">{invite ? `@${invite} t’invite à le rejoindre !` : 'Apprends avec tes amis'}</p>
        <p className="mx-auto mt-2 max-w-md text-[15px] text-muted">Ajoute tes amis, compare vos XP dans la ligue de la semaine et défiez-vous en duel de quiz. Il suffit d’un compte gratuit.</p>
        <Button onClick={openAccount} className="mt-5"><Sparkles size={17} />Créer un compte ou se connecter</Button>
      </div>
    )
  }
  if (!data) return <div className="glass flex items-center justify-center gap-2 rounded-3xl p-8 text-muted">{error ? <span role="alert">{error}</span> : <><Loader2 size={18} className="animate-spin" />Chargement de tes amis…</>}</div>
  if (!data.me.username) return <UsernameForm onDone={setData} />

  const acceptInvite = async () => {
    setBusyInvite(true); setInviteMsg('')
    try { const d = await api.friendRequest(invite); setData(d); clearInvite(); setInvite(null); floSay('cheer', `Demande envoyée à @${invite} !`) }
    catch (e) { if (['already_friends', 'self'].includes(e.code)) { clearInvite(); setInvite(null) } else setInviteMsg(api.errorText(e.code)) }
    finally { setBusyInvite(false) }
  }
  const respond = async (u, accept) => { try { setData(await api.friendRespond(u, accept)); if (accept) floSay('cheer', `@${u} est maintenant ton ami !`) } catch (e) { floSay('think', api.errorText(e.code)) } }
  const remove = async (u) => { if (!window.confirm(`Retirer @${u} de tes amis ?`)) return; try { setData(await api.friendRemove(u)) } catch (e) { floSay('think', api.errorText(e.code)) } }
  const showInvite = invite && invite.toLowerCase() !== data.me.username.toLowerCase() && !data.friends.some((f) => f.username.toLowerCase() === invite.toLowerCase())

  return (
    <div className="grid gap-4" data-friends>
      {showInvite && (
        <div className="glass rounded-3xl border-indigo-400/40 p-5">
          <p className="font-semibold">@{invite} t’a invité sur LinguaFlow. L’ajouter en ami ?</p>
          {inviteMsg && <p role="alert" className="mt-1 text-sm text-rose-600 dark:text-rose-400">{inviteMsg}</p>}
          <div className="mt-3 flex gap-2">
            <Button onClick={acceptInvite} disabled={busyInvite} className="!py-2.5 text-sm"><UserPlus size={16} />Ajouter</Button>
            <Button variant="ghost" onClick={() => { clearInvite(); setInvite(null) }} className="!py-2.5 text-sm">Plus tard</Button>
          </div>
        </div>
      )}
      {data.incoming.length > 0 && (
        <div className="glass rounded-3xl p-5" data-incoming>
          <p className="font-display text-lg font-bold">Demandes reçues</p>
          <ul className="mt-3 grid gap-2">
            {data.incoming.map((r) => (
              <li key={r.username} className="flex flex-wrap items-center gap-2 rounded-2xl border border-line/10 bg-line/[0.03] px-3 py-2">
                <span className="min-w-0 flex-1 truncate font-semibold">@{r.username}</span>
                <Button onClick={() => respond(r.username, true)} className="!py-2 text-sm"><Check size={15} />Accepter</Button>
                <button type="button" onClick={() => respond(r.username, false)} aria-label={`Refuser la demande de @${r.username}`} className="flex h-11 w-11 items-center justify-center rounded-xl text-muted hover:bg-line/5 hover:text-fg"><X size={17} /></button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <League data={data} onDuel={setSetup} onRemove={remove} />
      <DuelList duels={data.duels} onPlay={setPlaying} onView={setViewing} />
      <AddFriend me={data.me.username} onData={setData} />
      {data.outgoing.length > 0 && (
        <p className="px-2 text-sm text-muted">En attente de réponse : {data.outgoing.map((o, k) => (
          <span key={o.username}>{k > 0 && ', '}@{o.username} <button type="button" onClick={() => remove(o.username)} className="font-semibold text-indigo-600 hover:underline dark:text-indigo-300">annuler</button></span>
        ))}</p>
      )}
      <AnimatePresence>
        {setup && <DuelSetup key="setup" username={setup} onClose={() => setSetup(null)} onStart={(d) => { setSetup(null); setPlaying(d) }} />}
        {playing && <DuelPlay key="play" duel={playing} onClose={() => { setPlaying(null); load() }} onDone={() => {}} />}
        {viewing && <Sheet key="view" title={`Duel contre @${viewing.opponent} · ${viewing.level}`} onClose={() => setViewing(null)}><DuelResult d={viewing} /></Sheet>}
      </AnimatePresence>
    </div>
  )
}

/** Onglet Profil de l'application. */
export function FriendsAppSection() {
  const { account } = useApp()
  if (account.status === 'unavailable' || account.status === 'checking') return null
  return (
    <div id="amis" className="mb-4 scroll-mt-20">
      <p className="mb-2 flex items-center gap-2 px-1 font-display text-lg font-bold"><Users size={18} className="text-indigo-500" />Amis</p>
      <FriendsPanel />
    </div>
  )
}

/** Section du site (en mode application, le panneau est affiché dans l'onglet Profil). */
export default function Friends() {
  const { account } = useApp()
  if (account.status === 'unavailable' || account.status === 'checking') return null
  return (
    <section id="amis" className="relative py-24 sm:py-32">
      <div className="wrap max-w-3xl">
        <SectionHead icon={Users} eyebrow="Amis" title={<>Progresser <span className="grad-text">ensemble</span></>}
          sub="Ajoute tes amis, compare vos XP dans la ligue de la semaine et défiez-vous en duel de quiz. Tes amis voient seulement ton pseudo, ta langue, ton niveau, tes XP de la semaine, ta série et tes badges." />
        <div className="mt-10"><FriendsPanel /></div>
      </div>
    </section>
  )
}
