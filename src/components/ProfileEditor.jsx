// Profil modifiable : avatar (Flo personnalisé), pseudo, langue, niveau, objectif, rythme,
// e-mail, mot de passe, confidentialité (masquer sa progression, exporter, supprimer).
import { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { ChevronRight, Pencil, Languages, Gauge, Target, Clock, Compass, AtSign, Mail, KeyRound, LogOut, Moon, Sun, Bell, EyeOff, Download, Trash2, UserCircle2, Loader2, Check, Flame, Zap, Shield, BarChart3, Star, Lock, Volume2, Smartphone } from 'lucide-react'
import Avatar from './Avatar.jsx'
import { installApp, isInstalled, IOSHelp } from './InstallPrompt.jsx'
import { SLOTS, ITEMS, itemState, starsLeft, cleanAvatar, findItem } from '../lib/avatar.js'
import { badgeList } from '../lib/badges.js'
import { Sheet, Button } from './ui.jsx'
import { useApp, scrollToId } from '../lib/store.jsx'
import * as api from '../lib/account.js'
import { LANGS } from '../lib/lang.js'
import { GOALS, PACES } from '../lib/profile.js'
import { content } from '../data/index.js'
import { useSwitchLang } from './LangSwitch.jsx'
import { floSay } from '../lib/flo.js'
import { streakOf } from '../lib/days.js'

/* ---------- Petits éléments ---------- */
function Row({ icon: Icon, label, value, onClick, danger, right }) {
  return (
    <button type="button" onClick={onClick} className="flex min-h-[56px] w-full items-center gap-3 px-4 py-2 text-left hover:bg-line/[0.04]">
      <Icon size={19} className={`shrink-0 ${danger ? 'text-rose-500' : 'text-indigo-500'}`} />
      <span className={`min-w-0 flex-1 font-semibold ${danger ? 'text-rose-600 dark:text-rose-400' : ''}`}>{label}</span>
      {value != null && <span className="max-w-[50%] text-right text-sm text-muted [overflow-wrap:anywhere]">{value}</span>}
      {right ?? <ChevronRight size={18} className="shrink-0 text-muted" />}
    </button>
  )
}
function Group({ title, children }) {
  return (
    <div className="mb-4">
      <p className="mb-1.5 px-2 text-xs font-semibold uppercase tracking-wide text-muted">{title}</p>
      <div className="glass divide-y divide-line/10 overflow-hidden rounded-3xl">{children}</div>
    </div>
  )
}
function Switch({ on }) {
  return (
    <span aria-hidden className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${on ? 'bg-indigo-500' : 'bg-line/20'}`}>
      <span className={`absolute h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-6' : 'translate-x-1'}`} />
    </span>
  )
}
function Choice({ on, onClick, children }) {
  return (
    <button type="button" role="radio" aria-checked={on} onClick={onClick}
      className={`flex min-h-[52px] w-full items-center gap-3 rounded-2xl border px-4 py-2.5 text-left ${on ? 'border-indigo-400 bg-indigo-500/10' : 'border-line/10 bg-line/[0.03] hover:border-indigo-400/50'}`}>
      <span className="min-w-0 flex-1">{children}</span>
      {on && <Check size={18} className="shrink-0 text-indigo-500" />}
    </button>
  )
}
function Field({ id, label, type = 'text', value, onChange, autoComplete, icon: Icon }) {
  return (
    <label htmlFor={id} className="block">
      <span className="text-sm font-medium">{label}</span>
      <span className="mt-1.5 flex items-center gap-2 rounded-2xl border border-line/10 bg-line/[0.03] px-4 focus-within:border-indigo-400">
        <Icon size={17} className="shrink-0 text-muted" />
        <input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} autoCapitalize="off" spellCheck={false}
          className="min-h-[48px] w-full bg-transparent text-[16px] outline-none" />
      </span>
    </label>
  )
}
function useAction() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const run = async (fn) => {
    if (busy) return false
    setBusy(true); setError('')
    try { await fn(); return true } catch (e) { setError(api.errorText(e.code)); return false } finally { setBusy(false) }
  }
  return { busy, error, run }
}
const Err = ({ text }) => (text ? <p role="alert" className="text-sm font-medium text-rose-600 dark:text-rose-400">{text}</p> : null)

/* ---------- Fenêtres d'édition ---------- */
/* Boutique de l'avatar : onglets (pelage, chapeaux, tenues, fonds, cadres), aperçu, étoiles. */
function useAvatarCtx() {
  const app = useApp()
  const list = badgeList({ ...app, detectedEn: app.detectedEn, langLevels: app.langLevels })
  const badges = new Set(list.filter((b) => b.earned).map((b) => b.id))
  const bestStreakDays = Math.max(streakOf(app.days), badges.has('serie-30') ? 30 : badges.has('serie-7') ? 7 : badges.has('serie-3') ? 3 : 0)
  return { badges, exams: app.path.exams, bestStreakDays }
}
function AvatarSheet({ onClose }) {
  const { profile, updateProfile } = useApp()
  const ctx = useAvatarCtx()
  const [draft, setDraft] = useState(() => cleanAvatar(profile.avatar))
  const [tab, setTab] = useState('fur')
  const [buy, setBuy] = useState(null)
  const stars = starsLeft(profile)
  const save = () => { updateProfile({ avatar: draft }); floSay('cheer', 'Joli look !'); onClose() }
  const doBuy = () => {
    const { slot, item } = buy
    if (stars < item.price) return
    updateProfile({ owned: [...profile.owned, `${slot}:${item.id}`] })
    setDraft((d) => ({ ...d, [slot]: item.id }))
    setBuy(null)
    floSay('cheer', `${item.label} : à toi !`)
  }
  return (
    <Sheet title="Mon avatar" onClose={onClose}>
      <div className="flex items-center justify-between gap-3">
        <Avatar avatar={draft} mood="cheer" size="h-28 w-28" title="Aperçu de ton avatar" />
        <div className="text-right">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1.5 font-display text-lg font-extrabold text-amber-600 dark:text-amber-300" aria-label={`${stars} étoiles`}><Star size={18} fill="currentColor" />{stars}</p>
          <p className="mt-1 max-w-[180px] text-xs text-muted">1 étoile par séance, +2 si elle est parfaite, +10 par examen réussi.</p>
        </div>
      </div>
      <div role="tablist" aria-label="Catégories" className="no-scrollbar -mx-1 mt-4 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {SLOTS.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={`min-h-[40px] shrink-0 rounded-xl px-3 text-sm font-bold ${tab === id ? 'bg-indigo-500 text-white' : 'bg-line/5 text-muted hover:text-fg'}`}>{label}</button>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4" role="radiogroup" aria-label={SLOTS.find((x) => x[0] === tab)[1]}>
        {ITEMS[tab].map((item) => {
          const state = itemState(tab, item, profile, ctx)
          const on = draft[tab] === item.id
          const preview = { ...draft, [tab]: item.id }
          return (
            <button key={item.id} type="button" role="radio" aria-checked={on} data-item={`${tab}:${item.id}`}
              onClick={() => (state === 'owned' ? setDraft(preview) : setBuy({ slot: tab, item, state }))}
              className={`relative flex flex-col items-center gap-1 rounded-2xl border p-2 text-center text-[11px] font-semibold ${on ? 'border-indigo-400 bg-indigo-500/10' : 'border-line/10 hover:border-indigo-400/50'}`}>
              <span className={state === 'owned' ? '' : 'opacity-60'}><Avatar avatar={preview} animate={false} size="h-14 w-14" title={item.label} /></span>
              <span className="leading-tight">{item.label}</span>
              {state === 'buy' && <span className="absolute right-1 top-1 inline-flex items-center gap-0.5 rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-950"><Star size={10} fill="currentColor" />{item.price}</span>}
              {state === 'locked' && <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-line/20"><Lock size={11} /></span>}
            </button>
          )
        })}
      </div>
      {buy && (
        <div className="mt-4 rounded-2xl border border-line/15 bg-line/[0.03] p-4" role="status">
          <p className="font-semibold">{buy.item.label}</p>
          {buy.state === 'buy' ? (
            <>
              <p className="text-sm text-muted">Prix : {buy.item.price} étoiles · tu en as {stars}.</p>
              <div className="mt-3 flex gap-2">
                <Button onClick={doBuy} disabled={stars < buy.item.price} className="!py-2.5 text-sm" data-buy><Star size={15} fill="currentColor" />Acheter</Button>
                <Button variant="ghost" onClick={() => setBuy(null)} className="!py-2.5 text-sm">Annuler</Button>
              </div>
              {stars < buy.item.price && <p className="mt-2 text-xs text-muted">Encore {buy.item.price - stars} étoiles : fais quelques séances du parcours !</p>}
            </>
          ) : (
            <p className="text-sm text-muted"><Lock size={13} className="mr-1 inline" />À débloquer : {buy.item.how}.</p>
          )}
        </div>
      )}
      <Button onClick={save} className="mt-5 w-full"><Check size={17} />Enregistrer</Button>
    </Sheet>
  )
}

function UsernameSheet({ onClose }) {
  const { account, setUsername } = useApp()
  const [name, setName] = useState(account.username || '')
  const { busy, error, run } = useAction()
  const save = async (e) => {
    e.preventDefault()
    if (await run(async () => { const d = await api.setUsername(name.trim()); setUsername(d.me.username) })) { floSay('cheer', `C’est noté, @${name.trim()} !`); onClose() }
  }
  return (
    <Sheet title="Mon pseudo" onClose={onClose}>
      <form onSubmit={save} className="space-y-3">
        <p className="text-sm text-muted">C’est le nom que tes amis voient. 3 à 20 caractères : lettres sans accents, chiffres, point ou tiret bas.</p>
        <Field id="pf-username" label="Pseudo" value={name} onChange={setName} autoComplete="nickname" icon={AtSign} />
        <Err text={error} />
        <Button type="submit" disabled={busy || name.trim().length < 3} className="w-full">{busy ? <Loader2 size={17} className="animate-spin" /> : <><Check size={17} />Enregistrer</>}</Button>
      </form>
    </Sheet>
  )
}

function EmailSheet({ onClose }) {
  const { account, setAccountEmail } = useApp()
  const [email, setEmail] = useState(account.email || '')
  const [password, setPassword] = useState('')
  const { busy, error, run } = useAction()
  const save = async (e) => {
    e.preventDefault()
    if (await run(async () => { const d = await api.changeEmail(password, email.trim()); setAccountEmail(d.user.email) })) { floSay('cheer', 'Adresse e-mail mise à jour.'); onClose() }
  }
  return (
    <Sheet title="Adresse e-mail" onClose={onClose}>
      <form onSubmit={save} className="space-y-3">
        <Field id="pf-email" label="Nouvelle adresse" type="email" value={email} onChange={setEmail} autoComplete="email" icon={Mail} />
        <Field id="pf-email-pass" label="Mot de passe actuel (pour confirmer)" type="password" value={password} onChange={setPassword} autoComplete="current-password" icon={KeyRound} />
        <p className="text-xs text-muted">Par sécurité, un avis est envoyé à ton ancienne adresse.</p>
        <Err text={error} />
        <Button type="submit" disabled={busy || !password || !email} className="w-full">{busy ? <Loader2 size={17} className="animate-spin" /> : <><Check size={17} />Changer d’adresse</>}</Button>
      </form>
    </Sheet>
  )
}

function PasswordSheet({ onClose }) {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const { busy, error, run } = useAction()
  const save = async (e) => {
    e.preventDefault()
    if (await run(() => api.changePassword(current, next))) { floSay('cheer', 'Mot de passe changé. Tes autres appareils sont déconnectés.'); onClose() }
  }
  return (
    <Sheet title="Mot de passe" onClose={onClose}>
      <form onSubmit={save} className="space-y-3">
        <Field id="pf-pass-cur" label="Mot de passe actuel" type="password" value={current} onChange={setCurrent} autoComplete="current-password" icon={KeyRound} />
        <Field id="pf-pass-new" label="Nouveau mot de passe (8 caractères minimum)" type="password" value={next} onChange={setNext} autoComplete="new-password" icon={KeyRound} />
        <p className="text-xs text-muted">Par sécurité, tes autres appareils seront déconnectés.</p>
        <Err text={error} />
        <Button type="submit" disabled={busy || !current || next.length < 8} className="w-full">{busy ? <Loader2 size={17} className="animate-spin" /> : <><Check size={17} />Changer le mot de passe</>}</Button>
      </form>
    </Sheet>
  )
}

function ChoiceSheet({ title, options, value, onPick, onClose, note }) {
  return (
    <Sheet title={title} onClose={onClose}>
      {note && <p className="mb-3 text-sm text-muted">{note}</p>}
      <div className="grid gap-2" role="radiogroup" aria-label={title}>
        {options.map(([id, label, hint]) => (
          <Choice key={id} on={value === id} onClick={() => { onPick(id); onClose() }}>
            <span className="block font-semibold">{label}</span>
            {hint && <span className="block text-xs text-muted">{hint}</span>}
          </Choice>
        ))}
      </div>
    </Sheet>
  )
}

function DeleteSheet({ onClose }) {
  const { deleteAccount, closeAccount } = useApp()
  const [password, setPassword] = useState('')
  const { busy, error, run } = useAction()
  const remove = async (e) => {
    e.preventDefault()
    if (await run(() => deleteAccount(password))) { onClose(); closeAccount() }
  }
  return (
    <Sheet title="Supprimer mon compte" onClose={onClose}>
      <form onSubmit={remove} className="space-y-3">
        <p className="text-[15px]">La suppression est définitive : ton compte, ta progression, tes amis et tes duels seront effacés. Confirme avec ton mot de passe.</p>
        <Field id="pf-del" label="Mot de passe" type="password" value={password} onChange={setPassword} autoComplete="current-password" icon={KeyRound} />
        <Err text={error} />
        <button type="submit" disabled={busy || !password} className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-rose-600 px-4 font-semibold text-white disabled:opacity-50">
          {busy ? <Loader2 size={17} className="animate-spin" /> : <><Trash2 size={16} />Supprimer définitivement</>}
        </button>
      </form>
    </Sheet>
  )
}

/* ---------- Export des données d'un visiteur sans compte ---------- */
function exportLocal() {
  let data = {}
  try { data = JSON.parse(localStorage.getItem('linguaflow:v1') || '{}') } catch {}
  const url = URL.createObjectURL(new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), progress: data }, null, 2)], { type: 'application/json' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: 'linguaflow-mes-donnees.json' })
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}

/* ---------- En-tête du profil ---------- */
export function ProfileHeader() {
  const { account, profile, xp, level, lang, days } = useApp()
  const [edit, setEdit] = useState(false)
  const signed = account.status === 'user'
  const streak = streakOf(days)
  return (
    <div className="glass relative mb-4 overflow-hidden rounded-3xl p-5">
      <div aria-hidden className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-indigo-500/20 blur-3xl" />
      <div className="relative flex items-center gap-4">
        <button type="button" onClick={() => setEdit(true)} aria-label="Modifier mon avatar" className="relative shrink-0 rounded-3xl">
          <Avatar avatar={profile.avatar} size="h-24 w-24" title="Ton avatar" />
          <span className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500 text-white shadow-lg"><Pencil size={14} /></span>
        </button>
        <div className="min-w-0 flex-1">
          <p className="font-display text-2xl font-extrabold [overflow-wrap:anywhere]">{signed && account.username ? `@${account.username}` : signed ? 'Ton profil' : 'Invité'}</p>
          {signed && <p className="text-sm text-muted [overflow-wrap:anywhere]">{account.email}</p>}
          <div className="mt-2 flex flex-wrap gap-1.5 text-xs font-semibold">
            <span className="chip bg-line/5">{LANGS[lang].flag} {level}</span>
            <span className="chip bg-indigo-500/15 text-indigo-600 dark:text-indigo-300"><Zap size={12} />{xp} XP</span>
            <span className="chip bg-orange-500/15 text-orange-600 dark:text-orange-300"><Flame size={12} />{streak} j</span>
          </div>
        </div>
      </div>
      <AnimatePresence>{edit && <AvatarSheet key="avatar" onClose={() => setEdit(false)} />}</AnimatePresence>
    </div>
  )
}

/* ---------- Réglages du profil ---------- */
export default function ProfileEditor({ showHeader = true }) {
  const app = useApp()
  const { account, profile, updateProfile, theme, toggleTheme, openPlacement, openAccount, detected, level, setLevel, lang, logout, closeAccount } = app
  const { go: switchLang } = useSwitchLang()
  const [sheet, setSheet] = useState(null)
  const [busyExport, setBusyExport] = useState(false)
  const signed = account.status === 'user'
  const close = () => setSheet(null)
  const L = content(lang)
  const goal = GOALS[profile.goal]
  const pace = PACES.find((p) => p.minutes === profile.minutes)
  const go = (id) => { closeAccount(); setTimeout(() => scrollToId(id), 250) }
  const doExport = async () => {
    if (!signed) return exportLocal()
    setBusyExport(true)
    try { await api.exportData() } catch (e) { floSay('think', api.errorText(e.code)) } finally { setBusyExport(false) }
  }

  return (
    <div data-profile-editor>
      {showHeader && <ProfileHeader />}

      <Group title="Apprentissage">
        <Row icon={Languages} label="Langue apprise" value={`${LANGS[lang].flag} ${LANGS[lang].label}`} onClick={() => setSheet('lang')} />
        <Row icon={Gauge} label="Niveau du parcours" value={level} onClick={() => setSheet('level')} />
        <Row icon={Target} label="Objectif" value={goal ? `${goal.icon} ${goal.label}` : 'À choisir'} onClick={() => setSheet('goal')} />
        <Row icon={Clock} label="Temps par jour" value={pace ? `${pace.minutes} min · ${pace.xp} XP` : ''} onClick={() => setSheet('pace')} />
        <Row icon={Compass} label="Test de niveau" value={detected ? `Résultat : ${detected}` : 'À faire'} onClick={() => { closeAccount(); openPlacement() }} />
      </Group>

      <Group title="Compte">
        {account.status === 'unavailable' ? (
          <p className="px-4 py-3 text-sm text-muted">Les comptes ne sont pas disponibles sur cette version du site.</p>
        ) : signed ? (
          <>
            <Row icon={UserCircle2} label="Avatar" value={`${starsLeft(profile)} ★ · ${findItem('outfit', profile.avatar.outfit)?.label}`} onClick={() => setSheet('avatar')} />
            <Row icon={AtSign} label="Pseudo" value={account.username ? `@${account.username}` : 'À choisir'} onClick={() => setSheet('username')} />
            <Row icon={Mail} label="Adresse e-mail" value={account.email} onClick={() => setSheet('email')} />
            <Row icon={KeyRound} label="Mot de passe" value="••••••••" onClick={() => setSheet('password')} />
            <Row icon={LogOut} label="Se déconnecter" onClick={() => { closeAccount(); logout() }} right={<span />} />
          </>
        ) : (
          <>
            <Row icon={UserCircle2} label="Avatar" value={`${starsLeft(profile)} ★ · ${findItem('outfit', profile.avatar.outfit)?.label}`} onClick={() => setSheet('avatar')} />
            <Row icon={UserCircle2} label="Créer un compte / se connecter" value="Sauvegarde" onClick={openAccount} />
          </>
        )}
      </Group>

      <Group title="Préférences">
        <Row icon={theme === 'dark' ? Moon : Sun} label="Thème" value={theme === 'dark' ? 'Sombre' : 'Clair'} onClick={toggleTheme} />
        {!isInstalled() && <Row icon={Smartphone} label="Installer l’application" value="Écran d’accueil" onClick={() => installApp(() => setSheet('ios'))} />}
        <Row icon={Bell} label="Rappel quotidien" onClick={() => go('rappel')} />
        <Row icon={Volume2} label="Sons et vibrations des séances" onClick={() => updateProfile({ sfx: !profile.sfx })}
          right={<span role="switch" aria-checked={profile.sfx} aria-label="Sons et vibrations des séances"><Switch on={profile.sfx} /></span>} />
      </Group>

      {account.admin && (
        <Group title="Administration">
          <Row icon={BarChart3} label="Tableau de bord du site" value="Visites, comptes…" onClick={() => { location.href = '/admin' }} />
        </Group>
      )}

      <Group title="Confidentialité">
        {signed && (
          <Row icon={EyeOff} label="Masquer ma progression à mes amis" onClick={() => updateProfile({ hideStats: !profile.hideStats })}
            right={<span role="switch" aria-checked={profile.hideStats} aria-label="Masquer ma progression à mes amis"><Switch on={profile.hideStats} /></span>} />
        )}
        <Row icon={Download} label="Exporter mes données" value={busyExport ? '…' : 'Fichier JSON'} onClick={doExport} />
        {signed && <Row icon={Trash2} label="Supprimer mon compte" danger onClick={() => setSheet('delete')} />}
        <p className="flex items-start gap-2 px-4 py-3 text-xs text-muted"><Shield size={14} className="mt-0.5 shrink-0" />Aucune publicité, aucune revente. Tes amis voient seulement ton pseudo, ton avatar{profile.hideStats ? '' : ', ta langue, ton niveau, tes XP de la semaine, ta série et tes badges'}.</p>
      </Group>

      <AnimatePresence>
        {sheet === 'avatar' && <AvatarSheet key="avatar" onClose={close} />}
        {sheet === 'username' && <UsernameSheet key="username" onClose={close} />}
        {sheet === 'email' && <EmailSheet key="email" onClose={close} />}
        {sheet === 'password' && <PasswordSheet key="password" onClose={close} />}
        {sheet === 'delete' && <DeleteSheet key="delete" onClose={close} />}
        {sheet === 'ios' && <IOSHelp key="ios" onClose={close} />}
        {sheet === 'lang' && <ChoiceSheet key="lang" title="Langue apprise" value={lang} onClose={close} onPick={(l) => switchLang(l)}
          note="Chaque langue garde son niveau et sa progression."
          options={Object.values(LANGS).map((x) => [x.id, `${x.flag} ${x.label}`, null])} />}
        {sheet === 'level' && <ChoiceSheet key="level" title="Niveau du parcours" value={level} onClose={close} onPick={(l) => setLevel(l)}
          note="Le niveau choisit les leçons, flashcards et quiz qu’on te propose en premier."
          options={L.LEVELS.map((x) => [x.id, `${x.id} · ${x.name}`, x.tag])} />}
        {sheet === 'goal' && <ChoiceSheet key="goal" title="Pourquoi tu apprends" value={profile.goal} onClose={close} onPick={(g) => updateProfile({ goal: g })}
          options={Object.entries(GOALS).map(([id, g]) => [id, `${g.icon} ${g.label}`, g.hint])} />}
        {sheet === 'pace' && <ChoiceSheet key="pace" title="Temps par jour" value={profile.minutes} onClose={close} onPick={(m) => updateProfile({ minutes: m })}
          note="Ton objectif d’XP quotidien suit le temps choisi."
          options={PACES.map((p) => [p.minutes, `${p.minutes} minutes · ${p.label}`, `Objectif : ${p.xp} XP par jour`])} />}
      </AnimatePresence>
    </div>
  )
}
