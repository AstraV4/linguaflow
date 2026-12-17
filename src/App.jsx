import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import Levels from './components/Levels.jsx'
import Lab from './components/Lab.jsx'
import Method from './components/Method.jsx'
import Dashboard from './components/Dashboard.jsx'
import Footer from './components/Footer.jsx'
import Placement from './components/Placement.jsx'
import AccountModal from './components/Account.jsx'

export default function App() {
  return (
    <div className="noise relative">
      <Header />
      <main>
        <Hero />
        <Levels />
        <Lab />
        <Method />
        <Dashboard />
      </main>
      <Footer />
      <Placement />
      <AccountModal />
    </div>
  )
}
