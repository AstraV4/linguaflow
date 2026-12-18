import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { X, HelpCircle, Volume2 } from 'lucide-react'
import { decodeIpa } from '../lib/ipa.js'
import { useContent, useLang } from '../lib/useContent.js'
import { speak } from '../lib/speech.js'

/* Bouton « Comment lire cette prononciation ? » + panneau explicatif (API) */
export function IpaHelp({ ipa, word, accent = 'UK', className = '' }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}
        className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-cyan-700 hover:bg-cyan-500/10 dark:text-cyan-300 ${className}`}>
        <HelpCircle size={15} />Comment lire <span className="font-mono">{ipa}</span> ?
      </button>
      <IpaSheet open={open} onClose={() => setOpen(false)} ipa={ipa} word={word} accent={accent} />
    </>
  )
}

export function IpaSheet({ open, onClose, ipa, word, accent = 'UK' }) {
  const [all, setAll] = useState(false)
  const close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    if (!open) return
    setAll(!ipa)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && close.current()
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey) }
  }, [open, ipa])

  const { IPA_SYMBOLS } = useContent()
  const L = useLang()
  const symbols = ipa ? decodeIpa(ipa, IPA_SYMBOLS) : []
  const list = all ? IPA_SYMBOLS.filter((x) => !x.hidden) : symbols

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-[#090D16]/70 backdrop-blur-sm" onClick={onClose} aria-hidden />
          <motion.div role="dialog" aria-modal="true" aria-labelledby="ipa-title"
            initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            className="relative max-h-[88svh] w-full max-w-lg overflow-y-auto rounded-t-[28px] border border-line/10 bg-bg p-6 shadow-2xl sm:rounded-[28px]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">Lire la prononciation</p>
                <h2 id="ipa-title" className="mt-1 text-2xl font-extrabold">{word ? <>« {word} » <span className="font-mono text-xl text-cyan-600 dark:text-cyan-400">{ipa}</span></> : 'Les symboles phonétiques'}</h2>
              </div>
              <button onClick={onClose} aria-label="Fermer" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line/10 hover:bg-line/5"><X size={18} /></button>
            </div>

            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              Le texte entre barres obliques est la <b className="text-fg">transcription phonétique</b>, écrite avec l’Alphabet phonétique international (API).
              {L.id === 'en'
                ? ' L’orthographe anglaise ne dit pas comment un mot se prononce : la transcription, si. C’est celle des dictionnaires (Cambridge, Oxford), en anglais britannique.'
                : ' L’espagnol se lit presque comme il s’écrit, mais certains sons n’existent pas en français : la transcription les montre. Elle suit la prononciation standard d’Espagne.'}
            </p>
            {word && (
              <button onClick={() => speak(word, { accent })} className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-indigo-500 px-4 font-semibold text-white">
                <Volume2 size={17} />Écouter « {word} »
              </button>
            )}

            <div className="mt-5 flex items-center justify-between">
              <p className="font-display font-bold">{all ? 'Tous les symboles' : symbols.length ? 'Les sons de ce mot à retenir' : 'Ce mot se lit presque comme il s’écrit'}</p>
              {ipa && <button onClick={() => setAll((a) => !a)} className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400">{all ? 'Ce mot seulement' : 'Tous les symboles'}</button>}
            </div>
            <ul className="mt-3 grid gap-2">
              {list.map((x) => (
                <li key={x.s} className="flex items-center gap-3 rounded-2xl border border-line/10 bg-line/[0.03] px-3 py-2.5">
                  <span className="flex h-10 min-w-[44px] items-center justify-center rounded-xl bg-cyan-500/10 px-2 font-mono text-lg font-bold text-cyan-700 dark:text-cyan-300">{x.s === '.' ? '·' : x.s}</span>
                  <span className="flex-1 text-sm">{x.fr}</span>
                  {x.kind !== 'signe' && (
                    <button onClick={() => speak(x.ex, { accent })} aria-label={`Écouter l’exemple « ${x.ex} »`} className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-full bg-line/5 px-2.5 text-xs font-semibold hover:bg-indigo-500 hover:text-white">
                      <Volume2 size={13} />{x.ex}
                    </button>
                  )}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-muted">Les lettres b, d, f, k, l, m, n, p, s, t, v, z se prononcent comme en français. Astuce : écoutez le mot plusieurs fois en suivant la transcription des yeux.</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
