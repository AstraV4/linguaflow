// Sélecteur de la langue apprise (🇬🇧 / 🇪🇸) : chaque langue garde son niveau et sa progression.
import { useApp } from '../lib/store.jsx'
import { LANGS, LANG_IDS } from '../lib/lang.js'
import { floSay } from '../lib/flo.js'
import { stopAudio } from '../lib/audioPlayer.js'

export function useSwitchLang() {
  const { lang, setLang } = useApp()
  const next = LANG_IDS[(LANG_IDS.indexOf(lang) + 1) % LANG_IDS.length]
  const go = (l = next) => {
    if (l === lang) return
    stopAudio()
    if (typeof window !== 'undefined') window.speechSynthesis?.cancel()
    setLang(l)
    floSay('cheer', `${LANGS[l].hello} ! On passe ${l === 'es' ? 'à l’espagnol' : 'à l’anglais'} ${LANGS[l].flag}`)
  }
  return { lang, next, go }
}

export function LangToggle({ className = '' }) {
  const { lang, next, go } = useSwitchLang()
  const L = LANGS[lang]
  return (
    <button type="button" onClick={() => go()} data-lang-toggle
      aria-label={`Langue apprise : ${L.label.toLowerCase()}. Passer ${next === 'es' ? 'à l’espagnol' : 'à l’anglais'}`}
      title={`Tu apprends ${L.the} · toucher pour passer ${next === 'es' ? 'à l’espagnol' : 'à l’anglais'}`}
      className={`flex h-11 shrink-0 items-center justify-center gap-1 rounded-full border border-line/10 bg-line/5 px-2.5 text-sm font-bold hover:bg-line/10 ${className}`}>
      <span className="text-[19px] leading-none" aria-hidden>{L.flag}</span>
      <span className="hidden text-xs uppercase tracking-wide text-muted min-[480px]:inline">{L.id}</span>
    </button>
  )
}
