// Contenu et réglages de la langue étudiée en cours.
import { useApp } from './store.jsx'
import { content } from '../data/index.js'
import { LANGS } from './lang.js'

export const useContent = () => content(useApp().lang)
export const useLang = () => LANGS[useApp().lang]
