import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ArrowLeft, Trophy, Target, DoorOpen, Wrench, Moon, 
  Droplets, Clock, Star, Play, RotateCcw, CheckCircle,
  AlertTriangle, Zap, Award, TrendingUp, TrendingDown
} from 'lucide-react'

const TrainingGames = ({ onBack }) => {
  const [selectedGame, setSelectedGame] = useState(null)
  
  const games = [
    {
      id: 'buoyancy',
      title: 'Buoyancy Balance',
      description: 'Achieve neutral buoyancy and hover for 10 seconds',
      icon: Droplets,
      color: 'from-blue-500 to-cyan-500',
      difficulty: 'Easy'
    },
    {
      id: 'hatch',
      title: 'Hatch Navigation',
      description: 'Navigate through narrow hatches without touching edges',
      icon: DoorOpen,
      color: 'from-purple-500 to-pink-500',
      difficulty: 'Medium'
    },
    {
      id: 'repair',
      title: 'Repair Puzzle',
      description: 'Fix space station modules with drag-and-drop',
      icon: Wrench,
      color: 'from-orange-500 to-red-500',
      difficulty: 'Medium'
    },
    {
      id: 'handrail',
      title: 'Handrail Course',
      description: 'Navigate along handrails with physics-based movement',
      icon: Target,
      color: 'from-green-500 to-emerald-500',
      difficulty: 'Hard'
    },
    {
      id: 'lunar',
      title: 'Lunar Dive',
      description: 'Collect Moon rocks at the pool bottom',
      icon: Moon,
      color: 'from-yellow-500 to-amber-500',
      difficulty: 'Hard'
    }
  ]
  
  if (selectedGame) {
    const GameComponent = {
      buoyancy: BuoyancyGame,
      hatch: HatchGame,
      repair: RepairGame,
      handrail: HandrailGame,
      lunar: LunarGame
    }[selectedGame]
    
    return <GameComponent onBack={() => setSelectedGame(null)} />
  }
  
  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-space-darker via-blue-950 to-black relative overflow-hidden p-8">
      <motion.button
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={onBack}
        className="absolute top-4 left-4 z-50 glass rounded-full p-3 hover:bg-white hover:bg-opacity-20 transition-all"
      >
        <ArrowLeft size={24} />
      </motion.button>
      
      <div className="max-w-6xl mx-auto pt-16">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
            NBL Training Suite
          </h1>
          <p className="text-xl text-gray-300">
            Master 5 essential underwater training challenges
          </p>
        </motion.div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {games.map((game, index) => (
            <motion.div
              key={game.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => setSelectedGame(game.id)}
              className="glass rounded-2xl p-6 cursor-pointer hover:scale-105 transition-all hover:shadow-2xl hover:shadow-cyan-500/50"
            >
              <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${game.color} flex items-center justify-center mb-4`}>
                <game.icon size={32} className="text-white" />
              </div>
              
              <h3 className="text-2xl font-bold mb-2">{game.title}</h3>
              <p className="text-gray-400 text-sm mb-4">{game.description}</p>
              
              <div className="flex items-center justify-between">
                <span className={`text-xs px-3 py-1 rounded-full ${
                  game.difficulty === 'Easy' ? 'bg-green-500/20 text-green-400' :
                  game.difficulty === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-red-500/20 text-red-400'
                }`}>
                  {game.difficulty}
                </span>
                
                <Play size={20} className="text-cyan-400" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}

// Game 1: Buoyancy Balance Challenge
const BuoyancyGame = ({ onBack }) => {
  const canvasRef = useRef(null)
  const [gameState, setGameState] = useState('playing')
  const [weights, setWeights] = useState(50)
  const [hoverTime, setHoverTime] = useState(0)
  const [bestTime, setBestTime] = useState(0)
  const [astronautY, setAstronautY] = useState(250)
  const [velocity, setVelocity] = useState(0)
  const [status, setStatus] = useState('neutral')
  
  const NEUTRAL_ZONE_TOP = 235
  const NEUTRAL_ZONE_BOTTOM = 265
  const TARGET_TIME = 15
  const PRESSURE_EFFECT = 0.01 // Simulates water pressure
  
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    let animationId
    
    const gameLoop = () => {
      // Clear
      ctx.fillStyle = '#0a4d68'
      ctx.fillRect(0, 0, 800, 500)
      
      // Draw water gradient
      const gradient = ctx.createLinearGradient(0, 0, 0, 500)
      gradient.addColorStop(0, '#0a4d68')
      gradient.addColorStop(1, '#05293a')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, 800, 500)
      
      // Draw neutral zone
      ctx.fillStyle = 'rgba(0, 255, 136, 0.2)'
      ctx.fillRect(0, NEUTRAL_ZONE_TOP, 800, NEUTRAL_ZONE_BOTTOM - NEUTRAL_ZONE_TOP)
      ctx.strokeStyle = '#00ff88'
      ctx.lineWidth = 2
      ctx.strokeRect(0, NEUTRAL_ZONE_TOP, 800, NEUTRAL_ZONE_BOTTOM - NEUTRAL_ZONE_TOP)
      
      // Draw depth markers
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'
      ctx.font = '12px monospace'
      for (let i = 0; i < 500; i += 50) {
        ctx.fillText(`${i}m`, 10, i + 15)
        ctx.fillRect(50, i, 750, 1)
      }
      
      // Advanced Physics - Realistic underwater simulation
      const buoyancy = (50 - weights) * 0.025
      const depth = astronautY / 500
      const pressure = depth * PRESSURE_EFFECT
      const waterResistance = 0.92 - (Math.abs(velocity) * 0.01) // More resistance at higher speeds
      
      setVelocity(prev => {
        let newVel = prev + buoyancy - pressure
        newVel *= waterResistance
        // Add turbulence for realism
        newVel += (Math.random() - 0.5) * 0.1
        return newVel
      })
      
      setAstronautY(prev => {
        const newY = prev + velocity
        return Math.max(50, Math.min(450, newY))
      })
      
      // Check status
      if (astronautY >= NEUTRAL_ZONE_TOP && astronautY <= NEUTRAL_ZONE_BOTTOM) {
        setStatus('neutral')
        setHoverTime(prev => prev + 1/60)
      } else if (astronautY < NEUTRAL_ZONE_TOP) {
        setStatus('floating')
        setHoverTime(0)
      } else {
        setStatus('sinking')
        setHoverTime(0)
      }
      
      // Draw astronaut
      ctx.save()
      ctx.translate(400, astronautY)
      
      // Glow based on status
      if (status === 'neutral') {
        ctx.shadowBlur = 30
        ctx.shadowColor = '#00ff88'
      } else if (status === 'floating') {
        ctx.shadowBlur = 20
        ctx.shadowColor = '#ffcc00'
      } else {
        ctx.shadowBlur = 20
        ctx.shadowColor = '#ff6600'
      }
      
      // Body
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(-20, -30, 40, 60)
      
      // Helmet
      ctx.fillStyle = '#88ccff'
      ctx.beginPath()
      ctx.arc(0, -20, 15, 0, Math.PI * 2)
      ctx.fill()
      
      // Visor
      ctx.fillStyle = '#0088ff'
      ctx.beginPath()
      ctx.arc(0, -20, 10, 0, Math.PI * 2)
      ctx.fill()
      
      // Oxygen tank
      ctx.fillStyle = '#666666'
      ctx.fillRect(-10, 10, 20, 25)
      
      ctx.restore()
      ctx.shadowBlur = 0
      
      // Draw bubbles
      for (let i = 0; i < 20; i++) {
        const x = Math.random() * 800
        const y = (Date.now() / 10 + i * 50) % 500
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.5})`
        ctx.beginPath()
        ctx.arc(x, y, Math.random() * 3 + 1, 0, Math.PI * 2)
        ctx.fill()
      }
      
      // Check win
      if (hoverTime >= TARGET_TIME) {
        if (hoverTime > bestTime) setBestTime(hoverTime)
        setGameState('win')
        return
      }
      
      animationId = requestAnimationFrame(gameLoop)
    }
    
    animationId = requestAnimationFrame(gameLoop)
    return () => cancelAnimationFrame(animationId)
  }, [weights, astronautY, velocity, status, hoverTime])
  
  const restart = () => {
    setGameState('playing')
    setWeights(50)
    setHoverTime(0)
    setAstronautY(250)
    setVelocity(0)
  }
  
  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-space-darker to-blue-950 flex items-center justify-center p-8">
      <motion.button
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={onBack}
        className="absolute top-4 left-4 z-50 glass rounded-full p-3 hover:bg-white hover:bg-opacity-20 transition-all"
      >
        <ArrowLeft size={24} />
      </motion.button>
      
      <div className="max-w-5xl w-full">
        <div className="glass rounded-2xl p-6 mb-6">
          <h2 className="text-3xl font-bold mb-2 flex items-center gap-3">
            <Droplets className="text-cyan-400" size={32} />
            Buoyancy Balance Challenge
          </h2>
          <p className="text-gray-400">Adjust weights to hover in the neutral zone for {TARGET_TIME} seconds</p>
        </div>
        
        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2">
            <canvas
              ref={canvasRef}
              width={800}
              height={500}
              className="w-full border-4 border-cyan-500 rounded-xl shadow-2xl shadow-cyan-500/50"
            />
          </div>
          
          <div className="space-y-4">
            {/* Status */}
            <div className="glass rounded-xl p-4">
              <div className="text-sm opacity-75 mb-2">Status</div>
              <div className={`text-2xl font-bold flex items-center gap-2 ${
                status === 'neutral' ? 'text-green-400' :
                status === 'floating' ? 'text-yellow-400' : 'text-red-400'
              }`}>
                {status === 'neutral' && <CheckCircle size={24} />}
                {status === 'floating' && <TrendingUp size={24} />}
                {status === 'sinking' && <TrendingDown size={24} />}
                {status === 'neutral' ? 'NEUTRAL' : status === 'floating' ? 'FLOATING' : 'SINKING'}
              </div>
            </div>
            
            {/* Hover Time */}
            <div className="glass rounded-xl p-4">
              <div className="text-sm opacity-75 mb-2">Hover Time</div>
              <div className="text-3xl font-bold font-mono">
                {hoverTime.toFixed(1)}s / {TARGET_TIME}s
              </div>
              <div className="w-full bg-gray-700 rounded-full h-3 mt-2">
                <div
                  className="bg-gradient-to-r from-cyan-500 to-green-500 h-3 rounded-full transition-all"
                  style={{ width: `${(hoverTime / TARGET_TIME) * 100}%` }}
                />
              </div>
            </div>
            
            {/* Weight Control */}
            <div className="glass rounded-xl p-4">
              <div className="text-sm opacity-75 mb-2">Weight Adjustment</div>
              <div className="text-2xl font-bold mb-3">{weights} kg</div>
              
              <input
                type="range"
                min="0"
                max="100"
                value={weights}
                onChange={(e) => setWeights(parseInt(e.target.value))}
                className="w-full"
              />
              
              <div className="flex justify-between text-xs mt-2 opacity-75">
                <span>Light</span>
                <span>Heavy</span>
              </div>
            </div>
            
            {/* Best Time */}
            {bestTime > 0 && (
              <div className="glass rounded-xl p-4">
                <div className="flex items-center gap-2 text-yellow-400">
                  <Trophy size={20} />
                  <span className="font-bold">Best: {bestTime.toFixed(1)}s</span>
                </div>
              </div>
            )}
            
            {/* Instructions */}
            <div className="glass rounded-xl p-4">
              <div className="text-xs font-bold mb-2">NASA Training Info:</div>
              <div className="text-xs space-y-1 opacity-75">
                <div>🟢 Neutral = Microgravity</div>
                <div>🟡 Too Light = Floating</div>
                <div>🔴 Too Heavy = Sinking</div>
                <div className="mt-2 text-yellow-300">
                  💡 Real astronauts spend 7+ hours achieving perfect buoyancy!
                </div>
              </div>
            </div>
            
            <div className="glass rounded-xl p-4">
              <div className="text-xs font-bold mb-2">Physics:</div>
              <div className="text-xs space-y-1 opacity-75">
                <div>• Water pressure increases with depth</div>
                <div>• Turbulence affects stability</div>
                <div>• Resistance varies with speed</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <AnimatePresence>
        {gameState === 'win' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-80 backdrop-blur-sm"
          >
            <div className="glass rounded-2xl p-8 max-w-md text-center">
              <Trophy className="text-yellow-400 mx-auto mb-4" size={64} />
              <h2 className="text-3xl font-bold mb-4 text-green-400">Mission Complete!</h2>
              <p className="text-xl mb-6">You achieved neutral buoyancy!</p>
              
              <div className="glass rounded-xl p-4 mb-6">
                <div className="text-3xl font-bold">{hoverTime.toFixed(2)}s</div>
                <div className="text-sm opacity-75">Hover Time</div>
              </div>
              
              <button
                onClick={restart}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold py-4 px-8 rounded-xl flex items-center justify-center gap-2"
              >
                <RotateCcw size={24} />
                Try Again
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Game 2: Hatch Navigation Challenge
const HatchGame = ({ onBack }) => {
  const canvasRef = useRef(null)
  const [gameState, setGameState] = useState('playing')
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(3)
  const [playerY, setPlayerY] = useState(250)
  const [hatchesRef] = useState({ current: [] })
  const [keysRef] = useState({ current: {} })
  
  useEffect(() => {
    // Initialize hatches - Realistic NASA airlock sizes
    for (let i = 0; i < 5; i++) {
      hatchesRef.current.push({
        x: 200 + i * 350,
        gapY: 150 + Math.random() * 120,
        gapSize: 100 - i * 8, // Progressively tighter (like real training)
        passed: false,
        speed: 2.5 + (i * 0.3) // Increases with difficulty
      })
    }
    
    const handleKeyDown = (e) => { keysRef.current[e.key] = true }
    const handleKeyUp = (e) => { keysRef.current[e.key] = false }
    
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])
  
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || gameState !== 'playing') return
    
    const ctx = canvas.getContext('2d')
    let animationId
    const playerX = 100
    const playerSize = 40
    
    const gameLoop = () => {
      // Clear
      ctx.fillStyle = '#0a4d68'
      ctx.fillRect(0, 0, 1000, 500)
      
      // Move player - Realistic underwater movement (slower, more deliberate)
      const moveSpeed = 3.5 // Slower than before for realism
      if (keysRef.current['ArrowUp'] || keysRef.current['w']) {
        setPlayerY(prev => Math.max(playerSize/2, prev - moveSpeed))
      }
      if (keysRef.current['ArrowDown'] || keysRef.current['s']) {
        setPlayerY(prev => Math.min(500 - playerSize/2, prev + moveSpeed))
      }
      
      // Add water current effect
      setPlayerY(prev => prev + Math.sin(Date.now() / 1000) * 0.3)
      
      // Update and draw hatches
      hatchesRef.current.forEach((hatch, i) => {
        hatch.x -= 3
        
        // Draw hatch
        ctx.fillStyle = '#666666'
        ctx.fillRect(hatch.x, 0, 30, hatch.gapY)
        ctx.fillRect(hatch.x, hatch.gapY + hatch.gapSize, 30, 500 - (hatch.gapY + hatch.gapSize))
        
        // Draw edges
        ctx.strokeStyle = '#ff6600'
        ctx.lineWidth = 3
        ctx.strokeRect(hatch.x, 0, 30, hatch.gapY)
        ctx.strokeRect(hatch.x, hatch.gapY + hatch.gapSize, 30, 500 - (hatch.gapY + hatch.gapSize))
        
        // Check collision
        if (playerX + playerSize/2 > hatch.x && playerX - playerSize/2 < hatch.x + 30) {
          if (playerY - playerSize/2 < hatch.gapY || playerY + playerSize/2 > hatch.gapY + hatch.gapSize) {
            if (!hatch.hit) {
              hatch.hit = true
              setLives(prev => prev - 1)
            }
          } else if (!hatch.passed && playerX > hatch.x + 30) {
            hatch.passed = true
            setScore(prev => prev + 100)
          }
        }
        
        // Respawn
        if (hatch.x < -30) {
          hatch.x = 1000
          hatch.gapY = 150 + Math.random() * 100
          hatch.gapSize = Math.max(60, 120 - score / 100)
          hatch.passed = false
          hatch.hit = false
        }
      })
      
      // Draw player
      ctx.fillStyle = '#00ffff'
      ctx.shadowBlur = 20
      ctx.shadowColor = '#00ffff'
      ctx.beginPath()
      ctx.arc(playerX, playerY, playerSize/2, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0
      
      // Draw astronaut details
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(playerX - 10, playerY - 15, 20, 30)
      ctx.fillStyle = '#88ccff'
      ctx.beginPath()
      ctx.arc(playerX, playerY - 10, 8, 0, Math.PI * 2)
      ctx.fill()
      
      // Check game over
      if (lives <= 0) {
        setGameState('gameover')
        return
      }
      
      animationId = requestAnimationFrame(gameLoop)
    }
    
    animationId = requestAnimationFrame(gameLoop)
    return () => cancelAnimationFrame(animationId)
  }, [gameState, playerY, lives])
  
  const restart = () => {
    setGameState('playing')
    setScore(0)
    setLives(3)
    setPlayerY(250)
    hatchesRef.current = []
    for (let i = 0; i < 5; i++) {
      hatchesRef.current.push({
        x: 200 + i * 300,
        gapY: 150 + Math.random() * 100,
        gapSize: 120 - i * 10,
        passed: false
      })
    }
  }
  
  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-space-darker to-blue-950 flex items-center justify-center p-8">
      <motion.button
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={onBack}
        className="absolute top-4 left-4 z-50 glass rounded-full p-3"
      >
        <ArrowLeft size={24} />
      </motion.button>
      
      <div className="max-w-6xl w-full">
        <div className="glass rounded-2xl p-6 mb-6 flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold flex items-center gap-3">
              <DoorOpen className="text-purple-400" size={32} />
              Hatch Navigation Challenge
            </h2>
            <p className="text-gray-400">Navigate through hatches without touching the edges!</p>
          </div>
          
          <div className="flex gap-4">
            <div className="glass rounded-xl p-3">
              <div className="flex items-center gap-2">
                <Star className="text-yellow-400" size={20} />
                <span className="font-bold text-xl">{score}</span>
              </div>
            </div>
            
            <div className="glass rounded-xl p-3">
              <div className="flex gap-1">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className={`w-6 h-6 rounded-full ${i < lives ? 'bg-red-500' : 'bg-gray-600'}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
        
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={1000}
            height={500}
            className="w-full border-4 border-purple-500 rounded-xl shadow-2xl shadow-purple-500/50"
          />
          
          <div className="absolute top-4 right-4 z-50">
            <div className="glass rounded-xl p-3 text-sm">
              <div className="font-bold mb-2">Controls:</div>
              <div>↑/W: Move Up</div>
              <div>↓/S: Move Down</div>
            </div>
            
            <div className="glass rounded-xl p-3 text-xs">
              <div className="font-bold mb-2 text-purple-400">NASA Training:</div>
              <div className="space-y-1 opacity-75">
                <div>• Real airlocks: 40" diameter</div>
                <div>• EVA suits: 6ft tall</div>
                <div>• Precision is critical</div>
                <div>• Water currents add challenge</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <AnimatePresence>
        {gameState === 'gameover' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-80"
          >
            <div className="glass rounded-2xl p-8 max-w-md text-center">
              <h2 className="text-3xl font-bold mb-4 text-red-400">Mission Failed</h2>
              
              <div className="glass rounded-xl p-4 mb-6">
                <div className="text-3xl font-bold">{score}</div>
                <div className="text-sm opacity-75">Final Score</div>
              </div>
              
              <button
                onClick={restart}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-600 text-white font-bold py-4 px-8 rounded-xl flex items-center justify-center gap-2"
              >
                <RotateCcw size={24} />
                Try Again
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Game 3: Repair Puzzle
const RepairGame = ({ onBack }) => {
  const canvasRef = useRef(null)
  const [gameState, setGameState] = useState('playing')
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(90) // More time for realistic challenge
  const [wiresFixed, setWiresFixed] = useState(0)
  const [draggedWire, setDraggedWire] = useState(null)
  const [wires, setWires] = useState([])
  const [currentSpeed, setCurrentSpeed] = useState(1.5) // Faster default current
  const [oxygenUsed, setOxygenUsed] = useState(0)
  
  useEffect(() => {
    // Initialize wires
    const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00']
    const newWires = colors.map((color, i) => ({
      id: i,
      color,
      startX: 100,
      startY: 100 + i * 80,
      endX: 700,
      endY: 100 + i * 80,
      targetY: 100 + i * 80,
      currentEndY: 100 + Math.random() * 300,
      connected: false,
      drifting: true
    }))
    setWires(newWires)
  }, [])
  
  useEffect(() => {
    if (gameState !== 'playing') return
    
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 0) {
          setGameState('gameover')
          return 0
        }
        return prev - 1
      })
    }, 1000)
    
    return () => clearInterval(timer)
  }, [gameState])
  
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    let animationId
    
    const gameLoop = () => {
      // Clear
      ctx.fillStyle = '#0a4d68'
      ctx.fillRect(0, 0, 900, 500)
      
      // Draw panel
      ctx.fillStyle = '#333333'
      ctx.fillRect(50, 50, 800, 400)
      ctx.strokeStyle = '#666666'
      ctx.lineWidth = 3
      ctx.strokeRect(50, 50, 800, 400)
      
      // Update and draw wires
      wires.forEach((wire, i) => {
        // Drift effect for unconnected wires
        if (wire.drifting && !wire.connected) {
          wire.currentEndY += Math.sin(Date.now() / 500 + i) * currentSpeed
          wire.currentEndY = Math.max(100, Math.min(400, wire.currentEndY))
        }
        
        // Draw wire
        ctx.strokeStyle = wire.color
        ctx.lineWidth = 6
        ctx.shadowBlur = wire.connected ? 20 : 10
        ctx.shadowColor = wire.color
        
        ctx.beginPath()
        ctx.moveTo(wire.startX, wire.startY)
        ctx.lineTo(wire.endX, wire.connected ? wire.targetY : wire.currentEndY)
        ctx.stroke()
        
        ctx.shadowBlur = 0
        
        // Draw connectors
        ctx.fillStyle = wire.color
        ctx.beginPath()
        ctx.arc(wire.startX, wire.startY, 10, 0, Math.PI * 2)
        ctx.fill()
        
        ctx.fillStyle = wire.connected ? '#00ff00' : wire.color
        ctx.beginPath()
        ctx.arc(wire.endX, wire.connected ? wire.targetY : wire.currentEndY, 10, 0, Math.PI * 2)
        ctx.fill()
        
        // Draw target socket
        ctx.strokeStyle = wire.color
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.arc(wire.endX, wire.targetY, 15, 0, Math.PI * 2)
        ctx.stroke()
      })
      
      // Check win
      if (wires.every(w => w.connected)) {
        setGameState('win')
        return
      }
      
      animationId = requestAnimationFrame(gameLoop)
    }
    
    animationId = requestAnimationFrame(gameLoop)
    return () => cancelAnimationFrame(animationId)
  }, [wires, currentSpeed])
  
  const handleCanvasClick = (e) => {
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    
    wires.forEach((wire, i) => {
      const dist = Math.sqrt(Math.pow(x - wire.endX, 2) + Math.pow(y - wire.currentEndY, 2))
      const targetDist = Math.sqrt(Math.pow(x - wire.endX, 2) + Math.pow(y - wire.targetY, 2))
      
      if (dist < 15 && !wire.connected) {
        // Check if near target
        if (Math.abs(wire.currentEndY - wire.targetY) < 30) {
          const newWires = [...wires]
          newWires[i].connected = true
          newWires[i].drifting = false
          setWires(newWires)
          setWiresFixed(prev => prev + 1)
          setScore(prev => prev + 250)
        }
      }
    })
  }
  
  const handleMouseMove = (e) => {
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const y = e.clientY - rect.top
    
    wires.forEach((wire, i) => {
      const x = e.clientX - rect.left
      const dist = Math.sqrt(Math.pow(x - wire.endX, 2) + Math.pow(y - wire.currentEndY, 2))
      
      if (dist < 15 && !wire.connected) {
        const newWires = [...wires]
        newWires[i].currentEndY = y
        newWires[i].drifting = false
        setWires(newWires)
      }
    })
  }
  
  const handleMouseUp = () => {
    const newWires = wires.map(w => ({ ...w, drifting: !w.connected }))
    setWires(newWires)
  }
  
  const restart = () => {
    setGameState('playing')
    setScore(0)
    setTimeLeft(60)
    setWiresFixed(0)
    const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00']
    const newWires = colors.map((color, i) => ({
      id: i,
      color,
      startX: 100,
      startY: 100 + i * 80,
      endX: 700,
      endY: 100 + i * 80,
      targetY: 100 + i * 80,
      currentEndY: 100 + Math.random() * 300,
      connected: false,
      drifting: true
    }))
    setWires(newWires)
  }
  
  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-space-darker to-blue-950 flex items-center justify-center p-8">
      <motion.button onClick={onBack} className="absolute top-4 left-4 glass rounded-full p-3">
        <ArrowLeft size={24} />
      </motion.button>
      
      <div className="max-w-6xl w-full">
        <div className="glass rounded-2xl p-6 mb-6 flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold flex items-center gap-3">
              <Wrench className="text-orange-400" size={32} />
              Repair Puzzle Challenge
            </h2>
            <p className="text-gray-400">Connect all wires to their matching sockets before time runs out!</p>
          </div>
          
          <div className="flex gap-4">
            <div className="glass rounded-xl p-3">
              <div className="flex items-center gap-2">
                <Clock className="text-blue-400" size={20} />
                <span className="font-bold text-xl">{timeLeft}s</span>
              </div>
            </div>
            
            <div className="glass rounded-xl p-3">
              <div className="flex items-center gap-2">
                <CheckCircle className="text-green-400" size={20} />
                <span className="font-bold text-xl">{wiresFixed}/4</span>
              </div>
            </div>
            
            <div className="glass rounded-xl p-3">
              <div className="flex items-center gap-2">
                <Star className="text-yellow-400" size={20} />
                <span className="font-bold text-xl">{score}</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2">
            <canvas
              ref={canvasRef}
              width={900}
              height={500}
              onClick={handleCanvasClick}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              className="w-full border-4 border-orange-500 rounded-xl shadow-2xl shadow-orange-500/50 cursor-pointer"
            />
          </div>
          
          <div className="space-y-4">
            <div className="glass rounded-xl p-4">
              <div className="text-sm opacity-75 mb-2">Current Speed</div>
              <input
                type="range"
                min="0.5"
                max="3"
                step="0.5"
                value={currentSpeed}
                onChange={(e) => setCurrentSpeed(parseFloat(e.target.value))}
                className="w-full"
              />
              <div className="text-xs mt-2 opacity-75">Drift Speed: {currentSpeed}x</div>
            </div>
            
            <div className="glass rounded-xl p-4">
              <div className="text-sm font-bold mb-2">Instructions:</div>
              <div className="text-xs space-y-1 opacity-75">
                <div>1. Drag wire ends to sockets</div>
                <div>2. Match colors correctly</div>
                <div>3. Wires drift with current</div>
                <div>4. Complete before time runs out</div>
              </div>
            </div>
            
            <div className="glass rounded-xl p-4">
              <div className="text-sm font-bold mb-2 text-orange-400">Real NASA Repairs:</div>
              <div className="text-xs space-y-1 opacity-75">
                <div>• Gloves reduce dexterity by 50%</div>
                <div>• Underwater currents constant</div>
                <div>• Real repairs take 2-4 hours</div>
                <div>• Precision tools required</div>
                <div>💡 This simulates ISS module repair!</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <AnimatePresence>
        {(gameState === 'win' || gameState === 'gameover') && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-80"
          >
            <div className="glass rounded-2xl p-8 max-w-md text-center">
              {gameState === 'win' ? (
                <>
                  <Trophy className="text-yellow-400 mx-auto mb-4" size={64} />
                  <h2 className="text-3xl font-bold mb-4 text-green-400">Repair Complete!</h2>
                  <div className="glass rounded-xl p-4 mb-6">
                    <div className="text-3xl font-bold">{score}</div>
                    <div className="text-sm opacity-75">Final Score</div>
                  </div>
                </>
              ) : (
                <>
                  <AlertTriangle className="text-red-400 mx-auto mb-4" size={64} />
                  <h2 className="text-3xl font-bold mb-4 text-red-400">Time's Up!</h2>
                  <div className="glass rounded-xl p-4 mb-6">
                    <div className="text-xl">{wiresFixed}/4 wires fixed</div>
                  </div>
                </>
              )}
              
              <button
                onClick={restart}
                className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold py-4 px-8 rounded-xl flex items-center justify-center gap-2"
              >
                <RotateCcw size={24} />
                Try Again
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Game 4: Handrail Obstacle Course
const HandrailGame = ({ onBack }) => {
  const canvasRef = useRef(null)
  const [gameState, setGameState] = useState('playing')
  const [score, setScore] = useState(0)
  const [checkpointsReached, setCheckpointsReached] = useState(0)
  const [playerPos, setPlayerPos] = useState(0)
  const [momentum, setMomentum] = useState(0)
  const [keysRef] = useState({ current: {} })
  
  const totalCheckpoints = 10
  
  useEffect(() => {
    const handleKeyDown = (e) => { keysRef.current[e.key] = true }
    const handleKeyUp = (e) => { keysRef.current[e.key] = false }
    
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])
  
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || gameState !== 'playing') return
    
    const ctx = canvas.getContext('2d')
    let animationId
    
    const gameLoop = () => {
      // Clear
      ctx.fillStyle = '#0a4d68'
      ctx.fillRect(0, 0, 1000, 500)
      
      // Draw handrail
      ctx.strokeStyle = '#ffcc00'
      ctx.lineWidth = 8
      ctx.shadowBlur = 15
      ctx.shadowColor = '#ffcc00'
      
      const railY = 250
      ctx.beginPath()
      ctx.moveTo(0, railY)
      
      // Wavy handrail
      for (let x = 0; x <= 1000; x += 10) {
        const y = railY + Math.sin(x / 50) * 50
        ctx.lineTo(x, y)
      }
      ctx.stroke()
      ctx.shadowBlur = 0
      
      // Physics - momentum-based movement
      if (keysRef.current['ArrowRight'] || keysRef.current['d']) {
        setMomentum(prev => Math.min(5, prev + 0.2))
      } else if (keysRef.current['ArrowLeft'] || keysRef.current['a']) {
        setMomentum(prev => Math.max(-5, prev - 0.2))
      } else {
        setMomentum(prev => prev * 0.95) // Friction
      }
      
      setPlayerPos(prev => {
        const newPos = prev + momentum
        return Math.max(0, Math.min(1000, newPos))
      })
      
      // Draw checkpoints
      for (let i = 0; i < totalCheckpoints; i++) {
        const cpX = (i + 1) * (1000 / (totalCheckpoints + 1))
        const cpY = railY + Math.sin(cpX / 50) * 50
        
        const reached = i < checkpointsReached
        
        ctx.fillStyle = reached ? '#00ff00' : '#ff6600'
        ctx.shadowBlur = 20
        ctx.shadowColor = reached ? '#00ff00' : '#ff6600'
        ctx.beginPath()
        ctx.arc(cpX, cpY, 15, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0
        
        // Check if player reached checkpoint
        if (!reached && Math.abs(playerPos - cpX) < 20) {
          setCheckpointsReached(prev => prev + 1)
          setScore(prev => prev + 100)
        }
      }
      
      // Draw player
      const playerY = railY + Math.sin(playerPos / 50) * 50
      
      ctx.fillStyle = '#00ffff'
      ctx.shadowBlur = 25
      ctx.shadowColor = '#00ffff'
      ctx.beginPath()
      ctx.arc(playerPos, playerY, 20, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0
      
      // Draw astronaut on handrail
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(playerPos - 10, playerY - 15, 20, 30)
      ctx.fillStyle = '#88ccff'
      ctx.beginPath()
      ctx.arc(playerPos, playerY - 10, 8, 0, Math.PI * 2)
      ctx.fill()
      
      // Draw momentum indicator
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'
      ctx.fillRect(playerPos - 30, playerY - 40, 60, 5)
      ctx.fillStyle = momentum > 0 ? '#00ff00' : '#ff6600'
      ctx.fillRect(playerPos - 30, playerY - 40, Math.abs(momentum) * 12, 5)
      
      // Check win
      if (checkpointsReached >= totalCheckpoints) {
        setGameState('win')
        return
      }
      
      animationId = requestAnimationFrame(gameLoop)
    }
    
    animationId = requestAnimationFrame(gameLoop)
    return () => cancelAnimationFrame(animationId)
  }, [gameState, playerPos, momentum, checkpointsReached])
  
  const restart = () => {
    setGameState('playing')
    setScore(0)
    setCheckpointsReached(0)
    setPlayerPos(0)
    setMomentum(0)
  }
  
  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-space-darker to-blue-950 flex items-center justify-center p-8">
      <motion.button onClick={onBack} className="absolute top-4 left-4 glass rounded-full p-3">
        <ArrowLeft size={24} />
      </motion.button>
      
      <div className="max-w-6xl w-full">
        <div className="glass rounded-2xl p-6 mb-6 flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold flex items-center gap-3">
              <Target className="text-green-400" size={32} />
              Handrail Obstacle Course
            </h2>
            <p className="text-gray-400">Navigate along the handrail using momentum-based physics!</p>
          </div>
          
          <div className="flex gap-4">
            <div className="glass rounded-xl p-3">
              <div className="flex items-center gap-2">
                <CheckCircle className="text-green-400" size={20} />
                <span className="font-bold text-xl">{checkpointsReached}/{totalCheckpoints}</span>
              </div>
            </div>
            
            <div className="glass rounded-xl p-3">
              <div className="flex items-center gap-2">
                <Star className="text-yellow-400" size={20} />
                <span className="font-bold text-xl">{score}</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2">
            <canvas
              ref={canvasRef}
              width={1000}
              height={500}
              className="w-full border-4 border-green-500 rounded-xl shadow-2xl shadow-green-500/50"
            />
          </div>
          
          <div className="space-y-4">
            <div className="glass rounded-xl p-4">
              <div className="text-sm opacity-75 mb-2">Momentum</div>
              <div className="w-full bg-gray-700 rounded-full h-4">
                <div
                  className={`h-4 rounded-full ${momentum > 0 ? 'bg-green-500' : 'bg-orange-500'}`}
                  style={{ width: `${Math.abs(momentum) * 20}%` }}
                />
              </div>
              <div className="text-xs mt-2 opacity-75">
                {momentum > 0 ? 'Moving Right' : momentum < 0 ? 'Moving Left' : 'Stopped'}
              </div>
            </div>
            
            <div className="glass rounded-xl p-4">
              <div className="text-sm font-bold mb-2">Controls:</div>
              <div className="text-xs space-y-1 opacity-75">
                <div>→/D: Push Right</div>
                <div>←/A: Push Left</div>
                <div>Release: Coast</div>
              </div>
            </div>
            
            <div className="glass rounded-xl p-4">
              <div className="text-sm font-bold mb-2">Physics:</div>
              <div className="text-xs space-y-1 opacity-75">
                <div>• Momentum builds gradually</div>
                <div>• Friction slows you down</div>
                <div>• Plan your movements!</div>
              </div>
            </div>
            
            <div className="glass rounded-xl p-4">
              <div className="text-sm font-bold mb-2 text-green-400">NASA EVA Training:</div>
              <div className="text-xs space-y-1 opacity-75">
                <div>• Microgravity = no up/down</div>
                <div>• Handrails prevent drift</div>
                <div>• Real ISS has 100+ handrails</div>
                <div>• Astronauts train 100+ hours</div>
                <div>💡 This mimics spacewalk navigation!</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <AnimatePresence>
        {gameState === 'win' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-80"
          >
            <div className="glass rounded-2xl p-8 max-w-md text-center">
              <Trophy className="text-yellow-400 mx-auto mb-4" size={64} />
              <h2 className="text-3xl font-bold mb-4 text-green-400">Course Complete!</h2>
              
              <div className="glass rounded-xl p-4 mb-6">
                <div className="text-3xl font-bold">{score}</div>
                <div className="text-sm opacity-75">Final Score</div>
              </div>
              
              <button
                onClick={restart}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold py-4 px-8 rounded-xl flex items-center justify-center gap-2"
              >
                <RotateCcw size={24} />
                Try Again
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Game 5: Lunar Dive Bonus Level
const LunarGame = ({ onBack }) => {
  const canvasRef = useRef(null)
  const [gameState, setGameState] = useState('playing')
  const [score, setScore] = useState(0)
  const [samplesCollected, setSamplesCollected] = useState(0)
  const [depth, setDepth] = useState(0)
  const [oxygen, setOxygen] = useState(100)
  const [playerY, setPlayerY] = useState(50)
  const [keysRef] = useState({ current: {} })
  const [samples] = useState(() => {
    return Array.from({ length: 8 }, (_, i) => ({
      id: i,
      x: 100 + Math.random() * 700,
      y: 200 + i * 50,
      collected: false,
      type: i % 2 === 0 ? 'rock' : 'crystal'
    }))
  })
  
  useEffect(() => {
    const handleKeyDown = (e) => { keysRef.current[e.key] = true }
    const handleKeyUp = (e) => { keysRef.current[e.key] = false }
    
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])
  
  useEffect(() => {
    if (gameState !== 'playing') return
    
    const oxygenTimer = setInterval(() => {
      setOxygen(prev => {
        const newOxygen = prev - 0.5
        if (newOxygen <= 0) {
          setGameState('gameover')
          return 0
        }
        return newOxygen
      })
    }, 100)
    
    return () => clearInterval(oxygenTimer)
  }, [gameState])
  
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || gameState !== 'playing') return
    
    const ctx = canvas.getContext('2d')
    let animationId
    
    const gameLoop = () => {
      // Clear with depth gradient
      const gradient = ctx.createLinearGradient(0, 0, 0, 600)
      gradient.addColorStop(0, '#0a4d68')
      gradient.addColorStop(1, '#000000')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, 900, 600)
      
      // Move player
      if (keysRef.current['ArrowDown'] || keysRef.current['s']) {
        setPlayerY(prev => Math.min(550, prev + 3))
      }
      if (keysRef.current['ArrowUp'] || keysRef.current['w']) {
        setPlayerY(prev => Math.max(50, prev - 3))
      }
      
      setDepth(Math.floor(playerY / 10))
      
      // Draw depth markers
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'
      ctx.font = '14px monospace'
      for (let i = 0; i < 60; i += 10) {
        ctx.fillText(`${i}m`, 10, i * 10 + 15)
        ctx.fillRect(50, i * 10, 850, 1)
      }
      
      // Draw lunar floor
      ctx.fillStyle = '#4a4a5a'
      ctx.fillRect(0, 550, 900, 50)
      
      // Draw samples
      samples.forEach(sample => {
        if (sample.collected) return
        
        if (sample.type === 'rock') {
          ctx.fillStyle = '#888888'
          ctx.shadowBlur = 15
          ctx.shadowColor = '#888888'
          ctx.beginPath()
          ctx.arc(sample.x, sample.y, 15, 0, Math.PI * 2)
          ctx.fill()
          ctx.shadowBlur = 0
        } else {
          ctx.fillStyle = '#00ffff'
          ctx.shadowBlur = 20
          ctx.shadowColor = '#00ffff'
          ctx.beginPath()
          for (let i = 0; i < 6; i++) {
            const angle = (i * Math.PI) / 3
            const x = sample.x + Math.cos(angle) * 15
            const y = sample.y + Math.sin(angle) * 15
            if (i === 0) ctx.moveTo(x, y)
            else ctx.lineTo(x, y)
          }
          ctx.closePath()
          ctx.fill()
          ctx.shadowBlur = 0
        }
        
        // Check collection
        if (Math.abs(450 - sample.x) < 30 && Math.abs(playerY - sample.y) < 30) {
          sample.collected = true
          setScore(prev => prev + (sample.type === 'crystal' ? 200 : 100))
          setOxygen(prev => Math.min(100, prev + 10))
          setSamplesCollected(prev => prev + 1)
        }
      })
      
      // Draw player
      ctx.fillStyle = '#00ffff'
      ctx.shadowBlur = 30
      ctx.shadowColor = '#00ffff'
      ctx.beginPath()
      ctx.arc(450, playerY, 25, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0
      
      // Draw astronaut
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(435, playerY - 20, 30, 40)
      ctx.fillStyle = '#88ccff'
      ctx.beginPath()
      ctx.arc(450, playerY - 12, 12, 0, Math.PI * 2)
      ctx.fill()
      
      // Draw collection radius
      ctx.strokeStyle = 'rgba(0, 255, 255, 0.3)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(450, playerY, 30, 0, Math.PI * 2)
      ctx.stroke()
      
      // Check win
      if (samplesCollected >= samples.length) {
        setGameState('win')
        return
      }
      
      animationId = requestAnimationFrame(gameLoop)
    }
    
    animationId = requestAnimationFrame(gameLoop)
    return () => cancelAnimationFrame(animationId)
  }, [gameState, playerY, samplesCollected])
  
  const restart = () => {
    setGameState('playing')
    setScore(0)
    setSamplesCollected(0)
    setDepth(0)
    setOxygen(100)
    setPlayerY(50)
    samples.forEach(s => s.collected = false)
  }
  
  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-space-darker to-black flex items-center justify-center p-8">
      <motion.button onClick={onBack} className="absolute top-4 left-4 glass rounded-full p-3">
        <ArrowLeft size={24} />
      </motion.button>
      
      <div className="max-w-6xl w-full">
        <div className="glass rounded-2xl p-6 mb-6 flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold flex items-center gap-3">
              <Moon className="text-yellow-400" size={32} />
              Lunar Dive Challenge
            </h2>
            <p className="text-gray-400">Dive deep and collect all Moon samples!</p>
          </div>
          
          <div className="flex gap-4">
            <div className="glass rounded-xl p-3">
              <div className="flex items-center gap-2">
                <Droplets className="text-cyan-400" size={20} />
                <span className="font-bold text-xl">{Math.floor(oxygen)}%</span>
              </div>
            </div>
            
            <div className="glass rounded-xl p-3">
              <div className="flex items-center gap-2">
                <Target className="text-green-400" size={20} />
                <span className="font-bold text-xl">{samplesCollected}/8</span>
              </div>
            </div>
            
            <div className="glass rounded-xl p-3">
              <div className="flex items-center gap-2">
                <Star className="text-yellow-400" size={20} />
                <span className="font-bold text-xl">{score}</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2">
            <canvas
              ref={canvasRef}
              width={900}
              height={600}
              className="w-full border-4 border-yellow-500 rounded-xl shadow-2xl shadow-yellow-500/50"
            />
          </div>
          
          <div className="space-y-4">
            <div className="glass rounded-xl p-4">
              <div className="text-sm opacity-75 mb-2">Depth</div>
              <div className="text-3xl font-bold font-mono">{depth}m</div>
            </div>
            
            <div className="glass rounded-xl p-4">
              <div className="text-sm opacity-75 mb-2">Oxygen</div>
              <div className="w-full bg-gray-700 rounded-full h-4">
                <div
                  className={`h-4 rounded-full ${oxygen > 50 ? 'bg-cyan-500' : oxygen > 25 ? 'bg-yellow-500' : 'bg-red-500'}`}
                  style={{ width: `${oxygen}%` }}
                />
              </div>
            </div>
            
            <div className="glass rounded-xl p-4">
              <div className="text-sm font-bold mb-2">Controls:</div>
              <div className="text-xs space-y-1 opacity-75">
                <div>↑/W: Swim Up</div>
                <div>↓/S: Dive Down</div>
              </div>
            </div>
            
            <div className="glass rounded-xl p-4">
              <div className="text-sm font-bold mb-2">Samples:</div>
              <div className="text-xs space-y-1 opacity-75">
                <div>🌑 Rocks: +100 pts</div>
                <div>💎 Crystals: +200 pts</div>
                <div>💧 Collecting restores O₂</div>
              </div>
            </div>
            
            <div className="glass rounded-xl p-4">
              <div className="text-sm font-bold mb-2 text-yellow-400">Lunar Training:</div>
              <div className="text-xs space-y-1 opacity-75">
                <div>• Moon gravity = 1/6 Earth</div>
                <div>• NBL simulates lunar EVA</div>
                <div>• Sample collection critical</div>
                <div>• Oxygen management vital</div>
                <div>💡 Prepares for Artemis missions!</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <AnimatePresence>
        {(gameState === 'win' || gameState === 'gameover') && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-80"
          >
            <div className="glass rounded-2xl p-8 max-w-md text-center">
              {gameState === 'win' ? (
                <>
                  <Trophy className="text-yellow-400 mx-auto mb-4" size={64} />
                  <h2 className="text-3xl font-bold mb-4 text-green-400">Mission Complete!</h2>
                  <div className="glass rounded-xl p-4 mb-6">
                    <div className="text-3xl font-bold">{score}</div>
                    <div className="text-sm opacity-75">All Samples Collected!</div>
                  </div>
                </>
              ) : (
                <>
                  <AlertTriangle className="text-red-400 mx-auto mb-4" size={64} />
                  <h2 className="text-3xl font-bold mb-4 text-red-400">Out of Oxygen!</h2>
                  <div className="glass rounded-xl p-4 mb-6">
                    <div className="text-xl">{samplesCollected}/8 samples collected</div>
                  </div>
                </>
              )}
              
              <button
                onClick={restart}
                className="w-full bg-gradient-to-r from-yellow-500 to-amber-600 text-white font-bold py-4 px-8 rounded-xl flex items-center justify-center gap-2"
              >
                <RotateCcw size={24} />
                Try Again
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default TrainingGames
