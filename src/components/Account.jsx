import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useAnimationControls } from 'framer-motion'
import { X, UserRound, Mail, Lock, Eye, EyeOff, Cloud, CloudOff, Check, Loader2, LogOut, Trash2, Smartphone, ShieldCheck, Sparkles, ArrowLeft, KeyRound, MailCheck } from 'lucide-react'
import { Button, spring, shake } from './ui.jsx'
import { useApp } from '../lib/store.jsx'
import { errorText, mailAvailable, forgotPassword } from '../lib/account.js'
import { floSay } from '../lib/flo.js'
import Mascot from './Mascot.jsx'

/* Bouton du header : « Se connecter » ou initiale de l'utilisateur */
export function AccountButton({ className = '', full = false, onClick }) {
  const { account, openAccount } = useApp()
  if (account.status === 'unavailable' || account.status === 'checking') return null
  const user = account.status === 'user'
  const open = () => { onClick?.(); openAccount() }
  if (full) {
    return (
      <Button variant="ghost" onClick={open} className={`w-full ${className}`}>
        <UserRound size={16} />{user ? `Mon compte (${account.email})` : 'Se connecter / Créer un compte'}
      </Button>
    )
  }
  return (
    <button onClick={open} aria-label={user ? `Mon compte : ${account.email}` : 'Se connecter ou créer un compte'}
      className={`relative flex h-11 items-center gap-2 rounded-xl border border-line/10 px-3 text-sm font-medium hover:bg-line/5 ${className}`}>
      {user ? (
        <>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 text-xs font-bold uppercase text-white">{(account.email || '?')[0]}</span>
          <SyncDot sync={account.sync} />
        </>
      ) : (
        <><UserRound size={18} /><span className="hidden whitespace-nowrap 2xl:inline">Se connecter</span></>
      )}
    </button>
  )
}

function SyncDot({ sync }) {
  const color = { saved: 'bg-emerald-500', saving: 'bg-amber-400 animate-pulse', error: 'bg-rose-500', idle: 'bg-line/30' }[sync]
  return <span aria-hidden className={`absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full ring-2 ring-bg ${color}`} />
}

function SyncLine({ sync }) {
  const map = {
    saved: [Check, 'Progression synchronisée', 'text-emerald-600 dark:text-emerald-400'],
    saving: [Loader2, 'Synchronisation…', 'text-amber-600 dark:text-amber-400'],
    error: [CloudOff, 'Synchronisation impossible pour le moment : elle reprendra automatiquement.', 'text-rose-600 dark:text-rose-400'],
    idle: [Cloud, 'Prêt', 'text-muted'],
  }
  const [I, label, cls] = map[sync]
  return <p className={`flex items-center gap-2 text-sm font-medium ${cls}`}><I size={16} className={sync === 'saving' ? 'animate-spin' : ''} />{label}</p>
}

function Field({ icon: I, label, type = 'text', value, onChange, autoComplete, toggle, id, autoFocus }) {
  const [show, setShow] = useState(false)
  const t = toggle ? (show ? 'text' : 'password') : type
  return (
    <label htmlFor={id} className="block">
      <span className="text-sm font-medium">{label}</span>
      <span className="mt-1.5 flex items-center gap-2 rounded-2xl border border-line/10 bg-line/[0.03] px-4 focus-within:border-indigo-400">
        <I size={17} className="shrink-0 text-muted" />
        <input id={id} type={t} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} autoFocus={autoFocus}
          required className="min-h-[48px] w-full bg-transparent text-[16px] outline-none placeholder:text-muted focus-visible:!outline-none" />
        {toggle && (
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted hover:text-fg">
            {show ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        )}
      </span>
    </label>
  )
}

/* Mot de passe oublié : demande du lien par e-mail */
function ForgotForm({ initialEmail, onBack }) {
  const [email, setEmail] = useState(initialEmail)
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const controls = useAnimationControls()
  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    setBusy(true); setError('')
    try { await forgotPassword(email); setSent(true) }
    catch (err) { setError(errorText(err.code)); controls.start(shake) }
    finally { setBusy(false) }
  }
  return (
    <div className="mt-4">
      <button type="button" onClick={onBack} className="-ml-2 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2 text-sm font-semibold text-muted hover:text-fg"><ArrowLeft size={16} />Retour à la connexion</button>
      <Mascot mood={sent ? 'cheer' : 'think'} className="-mb-2 mt-2 h-24 w-20" title="Flo" />
      <h2 id="acc-title" className="text-3xl font-extrabold leading-tight">Mot de passe <span className="grad-text">oublié ?</span></h2>
      {sent ? (
        <div role="status" className="mt-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-[15px]">
          <p className="flex items-center gap-2 font-semibold text-emerald-700 dark:text-emerald-300"><MailCheck size={18} />Vérifiez votre boîte de réception</p>
          <p className="mt-2 text-muted">Si un compte existe avec <b className="break-all text-fg">{email}</b>, un e-mail vient de partir avec un lien pour choisir un nouveau mot de passe. Il est valable 30 minutes. Pensez à regarder dans les courriers indésirables.</p>
        </div>
      ) : (
        <>
          <p className="mt-2 text-[15px] text-muted">Indiquez l’adresse de votre compte : vous recevrez un lien pour choisir un nouveau mot de passe.</p>
          <motion.form animate={controls} onSubmit={submit} className="mt-5 space-y-4" noValidate>
            <Field id="acc-forgot" icon={Mail} label="Adresse e-mail" type="email" value={email} onChange={setEmail} autoComplete="email" autoFocus />
            {error && <p role="alert" className="rounded-xl bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-600 dark:text-rose-400">{error}</p>}
            <Button type="submit" disabled={busy || !email} className="w-full !py-4 text-base">
              {busy ? <Loader2 size={18} className="animate-spin" /> : <><Mail size={17} />Envoyer le lien</>}
            </Button>
          </motion.form>
        </>
      )}
    </div>
  )
}

/* Lien reçu par e-mail : choix du nouveau mot de passe */
function ResetForm() {
  const { resetPassword, cancelReset } = useApp()
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const controls = useAnimationControls()
  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    setBusy(true); setError('')
    try { await resetPassword(password); floSay('cheer', 'Nouveau mot de passe enregistré, te revoilà !') }
    catch (err) { setError(errorText(err.code)); controls.start(shake) }
    finally { setBusy(false) }
  }
  return (
    <div className="mt-4">
      <Mascot mood="wave" className="-mb-2 h-24 w-20" title="Flo" />
      <h2 id="acc-title" className="text-3xl font-extrabold leading-tight">Nouveau <span className="grad-text">mot de passe</span></h2>
      <p className="mt-2 text-[15px] text-muted">Choisissez un nouveau mot de passe. Par sécurité, vos autres appareils seront déconnectés.</p>
      <motion.form animate={controls} onSubmit={submit} className="mt-5 space-y-4" noValidate>
        <Field id="acc-newpass" icon={KeyRound} label="Nouveau mot de passe (8 caractères minimum)" toggle value={password} onChange={setPassword} autoComplete="new-password" autoFocus />
        {error && <p role="alert" className="rounded-xl bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-600 dark:text-rose-400">{error}</p>}
        <Button type="submit" disabled={busy || !password} className="w-full !py-4 text-base">
          {busy ? <Loader2 size={18} className="animate-spin" /> : <><Check size={17} />Enregistrer et me connecter</>}
        </Button>
        <button type="button" onClick={cancelReset} className="w-full min-h-[44px] text-sm font-semibold text-muted hover:text-fg">Annuler</button>
      </motion.form>
    </div>
  )
}

function AuthForm() {
  const { login, register } = useApp()
  const [mode, setMode] = useState('register') // register | login | forgot
  const [email, setEmail] = useState('')
  const [mail, setMail] = useState(false)
  useEffect(() => { let alive = true; mailAvailable().then((v) => alive && setMail(v)); return () => { alive = false } }, [])
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const controls = useAnimationControls()

  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    setBusy(true); setError('')
    try { await (mode === 'login' ? login(email, password) : register(email, password)) }
    catch (err) { setError(errorText(err.code)); controls.start(shake) }
    finally { setBusy(false) }
  }

  if (mode === 'forgot') return <ForgotForm initialEmail={email} onBack={() => { setMode('login'); setError('') }} />
  return (
    <div className="mt-4">
      <Mascot mood={mode === 'login' ? 'wave' : 'happy'} className="-mb-2 h-24 w-20" title="Flo" />
      <h2 id="acc-title" className="text-3xl font-extrabold leading-tight">
        {mode === 'login' ? <>Bon retour <span className="grad-text">parmi nous</span></> : <>Sauvegardez <span className="grad-text">votre progression</span></>}
      </h2>
      <p className="mt-2 text-[15px] text-muted">
        {mode === 'login' ? 'Retrouvez votre niveau, vos XP et votre série sur cet appareil.' : 'Créez un compte gratuit : votre progression vous suit sur ordinateur, tablette et téléphone.'}
      </p>

      <div role="tablist" aria-label="Connexion ou inscription" className="relative mt-5 grid grid-cols-2 rounded-2xl border border-line/10 bg-line/[0.03] p-1">
        {/* Pastille déplacée par translation (pas de layoutId : il bloquait la fermeture de la fenêtre) */}
        <motion.span aria-hidden animate={{ x: mode === 'login' ? '100%' : '0%' }} transition={spring}
          className="absolute bottom-1 left-1 top-1 w-[calc(50%-4px)] rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500" />
        {[['register', 'Créer un compte'], ['login', 'Se connecter']].map(([id, label]) => (
          <button key={id} role="tab" aria-selected={mode === id} onClick={() => { setMode(id); setError('') }}
            className={`relative min-h-[44px] rounded-xl text-sm font-semibold transition-colors ${mode === id ? 'text-white' : 'text-muted hover:text-fg'}`}>
            {label}
          </button>
        ))}
      </div>

      <motion.form animate={controls} onSubmit={submit} className="mt-5 space-y-4" noValidate>
        <Field id="acc-email" icon={Mail} label="Adresse e-mail" type="email" value={email} onChange={setEmail} autoComplete="email" autoFocus />
        <Field id="acc-pass" icon={Lock} label={mode === 'login' ? 'Mot de passe' : 'Mot de passe (8 caractères minimum)'} toggle value={password} onChange={setPassword}
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
        {mode === 'login' && mail && (
          <button type="button" onClick={() => { setMode('forgot'); setError('') }} className="-mt-2 min-h-[40px] text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-300">Mot de passe oublié ?</button>
        )}
        <AnimatePresence>
          {error && (
            <motion.p role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              className="rounded-xl bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-600 dark:text-rose-400">{error}</motion.p>
          )}
        </AnimatePresence>
        <Button type="submit" disabled={busy} className="w-full !py-4 text-base">
          {busy ? <Loader2 size={18} className="animate-spin" /> : mode === 'login' ? 'Se connecter' : <><Sparkles size={17} />Créer mon compte</>}
        </Button>
      </motion.form>

      {mode === 'register' && (
        <div className="mt-5 grid gap-2 sm:grid-cols-3">
          {[[Cloud, 'Sauvegarde automatique'], [Smartphone, 'Tous vos appareils'], [ShieldCheck, 'Mot de passe chiffré']].map(([I, t]) => (
            <p key={t} className="flex items-center gap-2 rounded-xl border border-line/10 bg-line/[0.03] px-3 py-2.5 text-xs font-medium"><I size={15} className="shrink-0 text-indigo-500" />{t}</p>
          ))}
        </div>
      )}
      <p className="mt-4 text-xs leading-relaxed text-muted">
        LinguaFlow conserve uniquement votre e-mail, votre mot de passe sous forme chiffrée (scrypt) et votre progression. Aucune publicité, aucun partage.
        {mail ? 'En cas d’oubli, vous pourrez choisir un nouveau mot de passe grâce à un lien envoyé par e-mail.' : 'Notez bien votre mot de passe : la réinitialisation par e-mail n’est pas encore disponible.'}
      </p>
    </div>
  )
}

function Profile() {
  const { account, logout, deleteAccount, xp, level, learned, bestStreak, closeAccount } = useApp()
  const [confirm, setConfirm] = useState(false)
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const controls = useAnimationControls()

  const remove = async (e) => {
    e.preventDefault()
    setBusy(true); setError('')
    try { await deleteAccount(password) ; closeAccount() }
    catch (err) { setError(errorText(err.code)); controls.start(shake) }
    finally { setBusy(false) }
  }

  return (
    <div className="mt-6">
      <div className="flex items-center gap-4">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-xl font-bold uppercase text-white">{(account.email || '?')[0]}</span>
        <div className="min-w-0">
          <h2 id="acc-title" className="truncate text-xl font-extrabold">{account.email || ''}</h2>
          <SyncLine sync={account.sync} />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[['Niveau', level], ['XP', xp], ['Mots appris', learned], ['Meilleure série', bestStreak]].map(([k, v]) => (
          <div key={k} className="rounded-2xl border border-line/10 bg-line/[0.03] p-4">
            <p className="text-xs text-muted">{k}</p><p className="mt-1 font-display text-2xl font-extrabold">{v}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 flex items-start gap-2 text-sm text-muted"><Smartphone size={16} className="mt-0.5 shrink-0 text-indigo-500" />Connectez-vous avec la même adresse sur un autre appareil : votre progression s’y retrouve automatiquement.</p>

      <Button variant="ghost" onClick={() => { closeAccount(); logout() }} className="mt-6 w-full"><LogOut size={16} />Se déconnecter</Button>

      <div className="mt-6 border-t border-line/10 pt-5">
        {!confirm ? (
          <button onClick={() => setConfirm(true)} className="flex min-h-[44px] items-center gap-2 text-sm font-medium text-rose-600 hover:underline dark:text-rose-400">
            <Trash2 size={15} />Supprimer mon compte et mes données
          </button>
        ) : (
          <motion.form animate={controls} onSubmit={remove} className="space-y-3">
            <p className="text-sm">La suppression est définitive : votre compte et votre progression seront effacés. Confirmez avec votre mot de passe.</p>
            <Field id="acc-del" icon={Lock} label="Mot de passe" toggle value={password} onChange={setPassword} autoComplete="current-password" />
            {error && <p role="alert" className="text-sm font-medium text-rose-600 dark:text-rose-400">{error}</p>}
            <div className="flex gap-2">
              <Button type="button" variant="ghost" onClick={() => { setConfirm(false); setPassword(''); setError('') }} className="flex-1">Annuler</Button>
              <button type="submit" disabled={busy || !password} className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-2xl bg-rose-600 px-4 text-sm font-semibold text-white disabled:opacity-50">
                {busy ? <Loader2 size={16} className="animate-spin" /> : <><Trash2 size={15} />Supprimer</>}
              </button>
            </div>
          </motion.form>
        )}
      </div>
    </div>
  )
}

export default function AccountModal() {
  const { accountOpen, closeAccount, account, resetToken } = useApp()
  const ref = useRef(null)

  useEffect(() => {
    if (!accountOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => { if (e.key === 'Escape') closeAccount() }
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey) }
  }, [accountOpen, closeAccount])

  return (
    <AnimatePresence>
      {accountOpen && (
        <motion.div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div className="absolute inset-0 bg-[#090D16]/70 backdrop-blur-md" onClick={closeAccount} aria-hidden />
          <motion.div ref={ref} role="dialog" aria-modal="true" aria-labelledby="acc-title"
            initial={{ y: 80, scale: .94, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: 60, scale: .96, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 26 }}
            className="relative max-h-[94svh] w-full max-w-lg overflow-y-auto rounded-t-[28px] border border-line/10 bg-bg shadow-[0_40px_120px_-20px_rgba(99,102,241,.45)] sm:rounded-[28px]">
            <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
              <div className="absolute -left-20 -top-24 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />
              <div className="absolute -bottom-24 -right-16 h-64 w-64 rounded-full bg-cyan-500/15 blur-3xl" />
            </div>
            <div className="relative p-6 sm:p-8">
              <div className="flex items-center justify-between gap-3">
                <span className="eyebrow"><UserRound size={14} className="text-cyan-500" />Mon compte LinguaFlow</span>
                <button onClick={closeAccount} aria-label="Fermer" className="flex h-11 w-11 items-center justify-center rounded-full border border-line/10 hover:bg-line/5"><X size={18} /></button>
              </div>
              {/* Pas d'animation de sortie ici : elle pouvait rester bloquée après l'animation de l'onglet actif. */}
              <motion.div key={resetToken ? 'reset' : account.status} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .25 }}>
                {resetToken ? <ResetForm /> : account.status === 'user' ? <Profile /> : <AuthForm />}
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
