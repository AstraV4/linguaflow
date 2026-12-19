// Proposition d'installer LinguaFlow comme une application (écran d'accueil du téléphone).
// Android / Chrome / Edge : vraie installation en un bouton (événement beforeinstallprompt).
// iPhone / iPad (Safari) : Apple ne permet pas l'installation automatique → on montre les 2 étapes à suivre.
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Smartphone, X, Share, PlusSquare, Download } from 'lucide-react'
import { Sheet, Button } from './ui.jsx'
import Mascot from './Mascot.jsx'
import { track } from '../lib/analytics.js'

const KEY = 'lf:install-dismissed'
const DAYS = 14
let deferred = null
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; window.dispatchEvent(new Event('lf:can-install')) })
  // L'appli doit avoir un service worker pour être installable.
  if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}))
}
export const isInstalled = () => typeof window !== 'undefined' && (window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true)
export const isIOS = () => typeof navigator !== 'undefined' && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))
const isMobile = () => typeof window !== 'undefined' && (isIOS() || /Android|Mobi/.test(navigator.userAgent))

/** Ouvre l'installation : bouton système si possible, sinon le mode d'emploi (iPhone). Renvoie true si le système a proposé l'installation. */
export async function installApp(showHelp) {
  if (deferred) {
    deferred.prompt()
    const { outcome } = await deferred.userChoice.catch(() => ({ outcome: 'dismissed' }))
    deferred = null
    if (outcome === 'accepted') track('install_prompt')
    return true
  }
  showHelp?.()
  return false
}
export const canInstall = () => !!deferred || isIOS()

export function IOSHelp({ onClose }) {
  return (
    <Sheet title="Installer LinguaFlow" onClose={onClose}>
      <div className="flex items-center gap-4">
        <Mascot mood="wave" className="h-24 w-20 shrink-0" title="Flo" />
        <p className="text-[15px]">Sur iPhone, l’installation se fait en deux gestes depuis <b>Safari</b> :</p>
      </div>
      <ol className="mt-4 grid gap-3">
        <li className="flex items-center gap-3 rounded-2xl bg-line/[0.04] p-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500 text-white"><Share size={20} /></span><span>Touche le bouton <b>Partager</b> en bas de l’écran.</span></li>
        <li className="flex items-center gap-3 rounded-2xl bg-line/[0.04] p-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500 text-white"><PlusSquare size={20} /></span><span>Choisis <b>« Sur l’écran d’accueil »</b>, puis <b>Ajouter</b>.</span></li>
      </ol>
      <p className="mt-4 text-sm text-muted">LinguaFlow s’ouvrira alors en plein écran, comme une vraie application, avec tes notifications de rappel.</p>
      <Button onClick={onClose} className="mt-5 w-full">J’ai compris</Button>
    </Sheet>
  )
}

/** Bandeau en bas du site, sur téléphone, après un petit moment ou une séance terminée. */
export default function InstallPrompt() {
  const [show, setShow] = useState(false)
  const [help, setHelp] = useState(false)
  useEffect(() => {
    let force = false
    try { force = sessionStorage.getItem('lf:install-force') === '1' } catch {}
    // Navigateurs pilotés par les tests automatiques : pas d'apparition spontanée (sauf demande explicite).
    if (!force && (isInstalled() || !isMobile() || navigator.webdriver)) return
    try { const t = +localStorage.getItem(KEY); if (!force && t && Date.now() - t < DAYS * 86400000) return } catch {}
    const open = () => setShow(true)
    const t = setTimeout(open, force ? 300 : 25000)
    window.addEventListener('lf:session-done', open)
    return () => { clearTimeout(t); window.removeEventListener('lf:session-done', open) }
  }, [])
  const dismiss = () => { setShow(false); try { localStorage.setItem(KEY, String(Date.now())) } catch {} }
  const go = async () => { const native = await installApp(() => setHelp(true)); if (native) setShow(false) }
  return (
    <>
      <AnimatePresence>
        {show && !help && (
          <motion.div initial={{ y: 120, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 120, opacity: 0 }} data-install-banner
            className={`fixed inset-x-3 z-[60] mx-auto flex max-w-md items-center gap-3 rounded-3xl border border-line/15 bg-bg/95 p-3 shadow-2xl backdrop-blur ${typeof window !== 'undefined' && window.__lfApp ? 'bottom-[calc(80px+env(safe-area-inset-bottom))]' : 'bottom-[calc(12px+env(safe-area-inset-bottom))]'}`}>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white"><Smartphone size={22} /></span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold leading-snug">Installe LinguaFlow sur ton téléphone</p>
              <p className="text-xs text-muted">Plein écran, accès en un geste, rappels quotidiens.</p>
            </div>
            <button type="button" onClick={go} className="flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-2xl bg-indigo-500 px-3 text-sm font-bold text-white"><Download size={16} />Installer</button>
            <button type="button" onClick={dismiss} aria-label="Plus tard" className="flex h-11 w-9 shrink-0 items-center justify-center text-muted hover:text-fg"><X size={18} /></button>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>{help && <IOSHelp key="ios" onClose={() => { setHelp(false); dismiss() }} />}</AnimatePresence>
    </>
  )
}
