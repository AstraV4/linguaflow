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
import { isAppMode } from './lib/flo.js'

const APP = isAppMode()

export default function App() {
  if (APP) return <><AppShell /><Placement /><AccountModal /></>
  return (
    <div className="noise relative">
      <Header />
      <main>
        <Hero />
        <Levels />
        <Lessons />
        <Lab />
        <FalseFriends />
        <Method />
        <Dashboard />
        <Faq />
      </main>
      <Footer />
      <Placement />
      <AccountModal />
    </div>
  )
}
