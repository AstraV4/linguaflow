import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { BellRing, BellOff, Send, Share, PlusSquare, Loader2 } from 'lucide-react'
import Mascot from './Mascot.jsx'
import { useApp } from '../lib/store.jsx'
import { track } from '../lib/analytics.js'
import { pushSupported, isIOS, isStandalone, getReminder, setReminder, enablePush, disablePush, currentSubscription, sendTest } from '../lib/push.js'

const HOURS = Array.from({ length: 17 }, (_, i) => i + 6) // 6 h → 22 h

function Toggle({ on, busy, onClick, label }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={onClick} disabled={busy}
      className={`relative h-8 w-14 shrink-0 rounded-full transition-colors disabled:opacity-60 ${on ? 'bg-emerald-500' : 'bg-line/15'}`}>
      <motion.span animate={{ x: on ? 26 : 2 }} transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className="absolute left-0 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white shadow">
        {busy && <Loader2 size={13} className="animate-spin text-indigo-500" />}
      </motion.span>
    </button>
  )
}

export default function Reminder() {
  const { account, openAccount } = useApp()
  const [s, setS] = useState(null) // réglages du compte
  const [device, setDevice] = useState(false) // cet appareil est abonné
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState(null)
  const supported = typeof window !== 'undefined' && pushSupported()
  const iosNeedsInstall = typeof window !== 'undefined' && isIOS() && !isStandalone()

  useEffect(() => {
    if (account.status !== 'user') { setS(null); return }
    let alive = true
    getReminder().then((r) => alive && setS(r)).catch(() => {})
    currentSubscription().then((sub) => alive && setDevice(!!sub)).catch(() => {})
    return () => { alive = false }
  }, [account.status, account.email])

  if (account.status === 'unavailable' || account.status === 'checking') return null

  const run = async (fn) => {
    setBusy(true); setMsg(null)
    try { await fn() } catch (e) {
      setMsg(e.code === 'denied' ? { ko: 'Notifications bloquées. Autorisez-les dans les réglages du navigateur pour ce site, puis réessayez.' }
        : e.code === 'dismissed' ? { ko: 'Autorisation non accordée. Réessayez et choisissez « Autoriser ».' }
        : e.code === 'rate_limited' ? { ko: 'Trop d’essais, patientez quelques minutes.' }
        : { ko: 'Impossible d’activer les notifications sur cet appareil pour le moment.' })
    } finally { setBusy(false) }
  }
  const toggle = () => run(async () => {
    if (device) { setS(await disablePush()); setDevice(false); setMsg({ ok: 'Rappel coupé sur cet appareil.' }) }
    else { setS(await enablePush(s.publicKey, s.hour)); setDevice(true); track('push_on'); setMsg({ ok: `C’est noté : rappel chaque jour vers ${s.hour} h, seulement s’il reste quelque chose à faire.` }) }
  })
  const changeHour = (h) => run(async () => { setS(await setReminder(h, s.enabled || device)) })
  const test = () => run(async () => {
    const r = await sendTest()
    setMsg(r.sent ? { ok: 'Notification de test envoyée. Elle peut mettre quelques secondes à arriver.' } : { ko: 'Aucun appareil abonné : activez d’abord le rappel.' })
  })

  let body
  if (account.status !== 'user') {
    body = (
      <>
        <p className="text-[15px] text-muted">Recevez une notification à l’heure de votre choix quand des révisions vous attendent ou que votre série est en jeu.</p>
        <button onClick={openAccount} className="chip mt-3 min-h-[44px] bg-indigo-500/15 !px-4 font-semibold text-indigo-600 hover:bg-indigo-500/25 dark:text-indigo-300">Créer un compte pour l’activer</button>
      </>
    )
  } else if (iosNeedsInstall) {
    body = (
      <>
        <p className="text-[15px] text-muted">Sur iPhone et iPad, les notifications fonctionnent quand LinguaFlow est installé sur l’écran d’accueil (iOS 16.4 ou plus récent) :</p>
        <ol className="mt-3 grid gap-2 text-sm">
          <li className="flex items-center gap-2"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-line/10"><Share size={15} /></span>Touchez « Partager » dans Safari</li>
          <li className="flex items-center gap-2"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-line/10"><PlusSquare size={15} /></span>Choisissez « Sur l’écran d’accueil »</li>
          <li className="flex items-center gap-2"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-line/10"><BellRing size={15} /></span>Ouvrez LinguaFlow depuis l’icône, reconnectez-vous et revenez ici</li>
        </ol>
      </>
    )
  } else if (!supported) {
    body = <p className="text-[15px] text-muted">Ce navigateur ne gère pas les notifications. Essayez Chrome, Edge, Firefox ou Safari récent.</p>
  } else if (!s) {
    body = <p className="flex items-center gap-2 text-sm text-muted"><Loader2 size={15} className="animate-spin" />Chargement…</p>
  } else {
    body = (
      <>
        <div className="flex items-center justify-between gap-4">
          <p className="text-[15px]"><span className="font-semibold">Rappel sur cet appareil</span><br />
            <span className="text-sm text-muted">{device ? 'Activé' : 'Désactivé'}{s.devices > (device ? 1 : 0) ? ` · actif aussi sur ${s.devices - (device ? 1 : 0)} autre${s.devices - (device ? 1 : 0) > 1 ? 's' : ''} appareil${s.devices - (device ? 1 : 0) > 1 ? 's' : ''}` : ''}</span></p>
          <Toggle on={device} busy={busy} onClick={toggle} label="Rappel quotidien sur cet appareil" />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm">Heure du rappel
            <select value={s.hour} disabled={busy} onChange={(e) => changeHour(Number(e.target.value))}
              className="min-h-[40px] rounded-xl border border-line/10 bg-bg px-3 font-semibold">
              {HOURS.map((h) => <option key={h} value={h}>{h} h</option>)}
            </select>
          </label>
          {device && <button type="button" onClick={test} disabled={busy} className="chip min-h-[40px] bg-line/5 !px-3 font-semibold hover:bg-line/10"><Send size={14} />Tester</button>}
        </div>
        <p className="mt-3 text-xs text-muted">Envoyé seulement s’il reste des révisions à faire ou si l’objectif du jour (50 XP) n’est pas atteint. Heure de votre fuseau ({s.tz}).</p>
      </>
    )
  }

  return (
    <motion.div id="rappel" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
      className="glass mb-4 flex flex-col gap-4 rounded-3xl p-5 sm:flex-row sm:items-start sm:p-6">
      <div className="flex items-center gap-3 sm:w-56 sm:shrink-0 sm:flex-col sm:items-start">
        <Mascot mood={device ? 'happy' : 'wave'} className="h-20 w-16 shrink-0 sm:h-28 sm:w-24" title="Flo" />
        <div>
          <p className="flex items-center gap-2 font-display text-lg font-extrabold">{device ? <BellRing size={18} className="text-emerald-500" /> : <BellOff size={18} className="text-muted" />}Rappel quotidien</p>
          <p className="text-sm text-muted">Flo vous fait signe au bon moment.</p>
        </div>
      </div>
      <div className="min-w-0 flex-1">
        {body}
        {msg && <p role="status" className={`mt-3 rounded-xl p-3 text-sm ${msg.ok ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'bg-rose-500/10 text-rose-700 dark:text-rose-300'}`}>{msg.ok || msg.ko}</p>}
      </div>
    </motion.div>
  )
}
