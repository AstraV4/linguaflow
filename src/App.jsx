import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import Levels from './components/Levels.jsx'
import Lab from './components/Lab.jsx'
import Method from './components/Method.jsx'
import Dashboard from './components/Dashboard.jsx'
import Footer from './components/Footer.jsx'
import Placement from './components/Placement.jsx'
import { Lessons, FalseFriends, Faq } from './components/Lessons.jsx'
import AccountModal from './components/Account.jsx'
import AppShell from './components/AppShell.jsx'
import Pronunciation from './components/Pronunciation.jsx'
import Dialogues from './components/Dialogues.jsx'
import Friends from './components/Friends.jsx'
import InstallPrompt from './components/InstallPrompt.jsx'
import { openFriends } from './lib/links.js'
import { useEffect, lazy, Suspense } from 'react'
const AdminDashboard = lazy(() => import('./components/AdminDashboard.jsx'))
const ADMIN = typeof location !== 'undefined' && location.pathname.replace(/\/+$/, '') === '/admin'
import { Celebrations } from './components/Badges.jsx'
import { Onboarding, Checklist } from './components/Onboarding.jsx'
import { isAppMode } from './lib/flo.js'

const APP = isAppMode()

export default function App() {
  // Lien d'invitation ou notification d'un ami : on amène directement à la section Amis.
  useEffect(() => {
    if (!openFriends) return
    setTimeout(() => (APP ? window.dispatchEvent(new CustomEvent('lf:goto', { detail: 'amis' })) : document.getElementById('amis')?.scrollIntoView({ behavior: 'smooth' })), 900)
  }, [])
  if (ADMIN) return <Suspense fallback={null}><AdminDashboard /><AccountModal /></Suspense>
  if (APP) return <><AppShell /><Placement /><AccountModal /><Onboarding /><Celebrations /><InstallPrompt /></>
  return (
    <div className="noise relative">
      <Header />
      <main>
        <Hero />
        <Levels />
        <Lessons />
        <Pronunciation />
        <Lab />
        <Dialogues />
        <FalseFriends />
        <Method />
        <Dashboard />
        <Friends />
        <Faq />
      </main>
      <Footer />
      <Placement />
      <AccountModal />
      <Onboarding />
      <Checklist variant="float" />
      <Celebrations />
      <InstallPrompt />
    </div>
  )
}
