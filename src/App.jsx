import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Home from './components/Home'
import ISSTour from './components/ISSTour'
import CupolaView from './components/CupolaView'
import NeutralBuoyancyGame from './components/NeutralBuoyancyGame'
import NBL2DGame from './components/NBL2DGame'
import TrainingGames from './components/TrainingGames'
import SpaceShooter from './components/SpaceShooter'
import StarField from './components/StarField'
import Header from './components/Header'

function App() {
  const [currentModule, setCurrentModule] = useState('home')

  const renderModule = () => {
    switch (currentModule) {
      case 'home':
        return <Home onNavigate={setCurrentModule} />
      case 'tour':
        return <ISSTour onBack={() => setCurrentModule('home')} />
      case 'cupola':
        return <CupolaView onBack={() => setCurrentModule('home')} />
      case 'game':
        return <TrainingGames onBack={() => setCurrentModule('home')} />
      case 'game2d':
        return <NBL2DGame onBack={() => setCurrentModule('home')} />
      case 'shooter':
        return <SpaceShooter onBack={() => setCurrentModule('home')} />
      case 'game3d':
        return <NeutralBuoyancyGame onBack={() => setCurrentModule('home')} />
      default:
        return <Home onNavigate={setCurrentModule} />
    }
  }

  return (
    <div className="relative w-full min-h-screen bg-space-darker overflow-x-hidden">
      <StarField />
      <Header currentModule={currentModule} onNavigate={setCurrentModule} />
      
      <main className="pt-20 pb-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentModule}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="relative z-10"
          >
            {renderModule()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}

export default App
