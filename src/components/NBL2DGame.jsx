import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ArrowLeft, Trophy, Heart, Zap, Target, Star, 
  Droplets, Clock, Award, Play, RotateCcw
} from 'lucide-react'

const NBL2DGame = ({ onBack }) => {
  const canvasRef = useRef(null)
  const [gameState, setGameState] = useState('menu') // menu, playing, paused, gameover, win
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(3)
  const [oxygen, setOxygen] = useState(100)
  const [time, setTime] = useState(0)
  const [level, setLevel] = useState(1)
  const [highScore, setHighScore] = useState(() => {
    const saved = localStorage.getItem('nbl2d-highscore')
    return saved ? parseInt(saved) : 0
  })
  const [combo, setCombo] = useState(0)
  const [powerUps, setPowerUps] = useState([])
  const [shields, setShields] = useState(0)
  const [speedBoost, setSpeedBoost] = useState(0)
  
  // Game objects
  const playerRef = useRef({
    x: 100,
    y: 300,
    width: 40,
    height: 60,
    velocityY: 0,
    velocityX: 0,
    isJumping: false,
    direction: 1, // 1 = right, -1 = left
    animation: 0
  })
  
  const obstaclesRef = useRef([])
  const collectiblesRef = useRef([])
  const particlesRef = useRef([])
  const keysRef = useRef({})
  
  // Game constants
  const GRAVITY = 0.5
  const JUMP_FORCE = -12
  const MOVE_SPEED = 5
  const CANVAS_WIDTH = 1200
  const CANVAS_HEIGHT = 600
  const GROUND_Y = 500
  
  // Initialize game
  useEffect(() => {
    if (gameState !== 'playing') return
    
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    let animationId
    let lastTime = Date.now()
    
    // Spawn initial objects
    spawnObstacles()
    spawnCollectibles()
    
    // Game loop
    const gameLoop = () => {
      const currentTime = Date.now()
      const deltaTime = (currentTime - lastTime) / 16.67 // Normalize to 60fps
      lastTime = currentTime
      
      // Clear canvas
      ctx.fillStyle = '#0a1929'
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
      
      // Draw background
      drawBackground(ctx)
      
      // Update and draw game objects
      updatePlayer(deltaTime)
      updateObstacles(deltaTime)
      updateCollectibles(deltaTime)
      updateParticles(deltaTime)
      
      drawPlayer(ctx)
      drawObstacles(ctx)
      drawCollectibles(ctx)
      drawParticles(ctx)
      
      // Check collisions
      checkCollisions()
      
      // Update oxygen
      setOxygen(prev => Math.max(0, prev - 0.05))
      
      // Update time
      setTime(prev => prev + 1/60)
      
      // Check game over
      if (oxygen <= 0 || lives <= 0) {
        setGameState('gameover')
        return
      }
      
      animationId = requestAnimationFrame(gameLoop)
    }
    
    animationId = requestAnimationFrame(gameLoop)
    
    return () => {
      if (animationId) cancelAnimationFrame(animationId)
    }
  }, [gameState, lives, oxygen])
  
  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e) => {
      keysRef.current[e.key] = true
      
      if (e.key === ' ' && !playerRef.current.isJumping) {
        playerRef.current.velocityY = JUMP_FORCE
        playerRef.current.isJumping = true
      }
      
      if (e.key === 'Escape') {
        setGameState(prev => prev === 'playing' ? 'paused' : 'playing')
      }
    }
    
    const handleKeyUp = (e) => {
      keysRef.current[e.key] = false
    }
    
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])
  
  // Player physics
  const updatePlayer = (deltaTime) => {
    const player = playerRef.current
    
    // Horizontal movement
    if (keysRef.current['ArrowLeft'] || keysRef.current['a']) {
      player.velocityX = -MOVE_SPEED
      player.direction = -1
    } else if (keysRef.current['ArrowRight'] || keysRef.current['d']) {
      player.velocityX = MOVE_SPEED
      player.direction = 1
    } else {
      player.velocityX *= 0.8 // Friction
    }
    
    // Vertical movement (swimming)
    if (keysRef.current['ArrowUp'] || keysRef.current['w']) {
      player.velocityY = -3
    } else if (keysRef.current['ArrowDown'] || keysRef.current['s']) {
      player.velocityY = 3
    } else {
      player.velocityY += GRAVITY * 0.3 // Reduced gravity for underwater
    }
    
    // Apply velocity
    player.x += player.velocityX * deltaTime
    player.y += player.velocityY * deltaTime
    
    // Boundaries
    player.x = Math.max(0, Math.min(CANVAS_WIDTH - player.width, player.x))
    
    // Ground collision
    if (player.y + player.height >= GROUND_Y) {
      player.y = GROUND_Y - player.height
      player.velocityY = 0
      player.isJumping = false
    }
    
    // Ceiling
    if (player.y <= 0) {
      player.y = 0
      player.velocityY = 0
    }
    
    // Animation
    player.animation += 0.1
  }
  
  // Spawn obstacles
  const spawnObstacles = () => {
    obstaclesRef.current = []
    for (let i = 0; i < 5; i++) {
      obstaclesRef.current.push({
        x: CANVAS_WIDTH + i * 400,
        y: Math.random() * (GROUND_Y - 100) + 50,
        width: 60,
        height: 60,
        type: Math.random() > 0.5 ? 'rock' : 'debris',
        speed: 2 + level * 0.5
      })
    }
  }
  
  // Update obstacles
  const updateObstacles = (deltaTime) => {
    obstaclesRef.current.forEach(obs => {
      obs.x -= obs.speed * deltaTime
      
      // Respawn
      if (obs.x + obs.width < 0) {
        obs.x = CANVAS_WIDTH + Math.random() * 200
        obs.y = Math.random() * (GROUND_Y - 100) + 50
        obs.type = Math.random() > 0.5 ? 'rock' : 'debris'
      }
    })
  }
  
  // Spawn collectibles
  const spawnCollectibles = () => {
    collectiblesRef.current = []
    for (let i = 0; i < 8; i++) {
      collectiblesRef.current.push({
        x: CANVAS_WIDTH + i * 300,
        y: Math.random() * (GROUND_Y - 100) + 50,
        width: 30,
        height: 30,
        type: Math.random() > 0.7 ? 'oxygen' : 'star',
        collected: false,
        animation: Math.random() * Math.PI * 2
      })
    }
  }
  
  // Update collectibles
  const updateCollectibles = (deltaTime) => {
    collectiblesRef.current.forEach(col => {
      if (!col.collected) {
        col.x -= (2 + level * 0.3) * deltaTime
        col.animation += 0.1
        
        // Respawn
        if (col.x + col.width < 0) {
          col.x = CANVAS_WIDTH + Math.random() * 200
          col.y = Math.random() * (GROUND_Y - 100) + 50
          col.type = Math.random() > 0.7 ? 'oxygen' : 'star'
          col.collected = false
        }
      }
    })
  }
  
  // Particles (bubbles)
  const updateParticles = (deltaTime) => {
    // Add new bubbles
    if (Math.random() > 0.9) {
      particlesRef.current.push({
        x: Math.random() * CANVAS_WIDTH,
        y: CANVAS_HEIGHT,
        size: Math.random() * 5 + 2,
        speed: Math.random() * 2 + 1,
        opacity: Math.random() * 0.5 + 0.3
      })
    }
    
    // Update bubbles
    particlesRef.current = particlesRef.current.filter(p => {
      p.y -= p.speed * deltaTime
      return p.y > -10
    })
  }
  
  // Collision detection
  const checkCollisions = () => {
    const player = playerRef.current
    
    // Check obstacles
    obstaclesRef.current.forEach(obs => {
      if (checkRectCollision(player, obs)) {
        setLives(prev => Math.max(0, prev - 1))
        createExplosion(obs.x, obs.y)
        obs.x = CANVAS_WIDTH + Math.random() * 200
      }
    })
    
    // Check collectibles
    collectiblesRef.current.forEach(col => {
      if (!col.collected && checkRectCollision(player, col)) {
        col.collected = true
        
        if (col.type === 'oxygen') {
          setOxygen(prev => Math.min(100, prev + 20))
        } else {
          setScore(prev => prev + 100)
        }
        
        createSparkles(col.x, col.y)
      }
    })
  }
  
  // Rectangle collision
  const checkRectCollision = (a, b) => {
    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y
  }
  
  // Create explosion effect
  const createExplosion = (x, y) => {
    for (let i = 0; i < 10; i++) {
      particlesRef.current.push({
        x: x,
        y: y,
        size: Math.random() * 3 + 1,
        speed: Math.random() * 5 + 2,
        opacity: 1,
        vx: (Math.random() - 0.5) * 5,
        vy: (Math.random() - 0.5) * 5,
        color: '#ff6600'
      })
    }
  }
  
  // Create sparkles
  const createSparkles = (x, y) => {
    for (let i = 0; i < 5; i++) {
      particlesRef.current.push({
        x: x,
        y: y,
        size: Math.random() * 4 + 2,
        speed: Math.random() * 3 + 1,
        opacity: 1,
        vx: (Math.random() - 0.5) * 3,
        vy: (Math.random() - 0.5) * 3,
        color: '#ffcc00'
      })
    }
  }
  
  // Drawing functions
  const drawBackground = (ctx) => {
    // Water gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT)
    gradient.addColorStop(0, '#0a4d68')
    gradient.addColorStop(1, '#05293a')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
    
    // Light rays
    ctx.fillStyle = 'rgba(255, 255, 255, 0.03)'
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(i * 250, 0, 50, CANVAS_HEIGHT)
    }
    
    // Ground
    ctx.fillStyle = '#0d3a52'
    ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y)
    
    // Grid on ground
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)'
    ctx.lineWidth = 1
    for (let i = 0; i < CANVAS_WIDTH; i += 50) {
      ctx.beginPath()
      ctx.moveTo(i, GROUND_Y)
      ctx.lineTo(i, CANVAS_HEIGHT)
      ctx.stroke()
    }
  }
  
  const drawPlayer = (ctx) => {
    const player = playerRef.current
    
    ctx.save()
    ctx.translate(player.x + player.width/2, player.y + player.height/2)
    if (player.direction === -1) ctx.scale(-1, 1)
    
    // Astronaut body
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(-player.width/2, -player.height/2, player.width, player.height)
    
    // Helmet
    ctx.fillStyle = '#88ccff'
    ctx.beginPath()
    ctx.arc(0, -player.height/3, player.width/3, 0, Math.PI * 2)
    ctx.fill()
    
    // Visor
    ctx.fillStyle = '#0088ff'
    ctx.beginPath()
    ctx.arc(0, -player.height/3, player.width/4, 0, Math.PI * 2)
    ctx.fill()
    
    // Arms (animated)
    const armSwing = Math.sin(player.animation) * 10
    ctx.fillStyle = '#cccccc'
    ctx.fillRect(-player.width/2 - 5, -player.height/4 + armSwing, 8, 25)
    ctx.fillRect(player.width/2 - 3, -player.height/4 - armSwing, 8, 25)
    
    // Legs (animated)
    const legSwing = Math.sin(player.animation + Math.PI) * 8
    ctx.fillRect(-player.width/3, player.height/2 - 10 + legSwing, 12, 20)
    ctx.fillRect(player.width/6, player.height/2 - 10 - legSwing, 12, 20)
    
    // Oxygen tank
    ctx.fillStyle = '#666666'
    ctx.fillRect(-player.width/4, player.height/4, player.width/2, player.height/3)
    
    ctx.restore()
    
    // Glow effect
    ctx.shadowBlur = 20
    ctx.shadowColor = '#00ffff'
    ctx.strokeStyle = '#00ffff'
    ctx.lineWidth = 2
    ctx.strokeRect(player.x, player.y, player.width, player.height)
    ctx.shadowBlur = 0
  }
  
  const drawObstacles = (ctx) => {
    obstaclesRef.current.forEach(obs => {
      if (obs.type === 'rock') {
        // Rock obstacle
        ctx.fillStyle = '#555555'
        ctx.beginPath()
        ctx.moveTo(obs.x + obs.width/2, obs.y)
        ctx.lineTo(obs.x + obs.width, obs.y + obs.height)
        ctx.lineTo(obs.x, obs.y + obs.height)
        ctx.closePath()
        ctx.fill()
        
        ctx.fillStyle = '#333333'
        ctx.fillRect(obs.x + 10, obs.y + 20, 15, 15)
      } else {
        // Debris obstacle
        ctx.fillStyle = '#ff6600'
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height)
        
        ctx.fillStyle = '#ff9933'
        ctx.fillRect(obs.x + 10, obs.y + 10, obs.width - 20, obs.height - 20)
        
        // Warning stripes
        ctx.strokeStyle = '#ffff00'
        ctx.lineWidth = 3
        for (let i = 0; i < 3; i++) {
          ctx.beginPath()
          ctx.moveTo(obs.x, obs.y + i * 20)
          ctx.lineTo(obs.x + obs.width, obs.y + i * 20)
          ctx.stroke()
        }
      }
    })
  }
  
  const drawCollectibles = (ctx) => {
    collectiblesRef.current.forEach(col => {
      if (col.collected) return
      
      const bounce = Math.sin(col.animation) * 5
      
      if (col.type === 'oxygen') {
        // Oxygen tank
        ctx.fillStyle = '#00ff88'
        ctx.shadowBlur = 15
        ctx.shadowColor = '#00ff88'
        ctx.beginPath()
        ctx.arc(col.x + col.width/2, col.y + col.height/2 + bounce, col.width/2, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0
        
        // O2 symbol
        ctx.fillStyle = '#ffffff'
        ctx.font = 'bold 12px Arial'
        ctx.textAlign = 'center'
        ctx.fillText('O₂', col.x + col.width/2, col.y + col.height/2 + bounce + 5)
      } else {
        // Star collectible
        ctx.fillStyle = '#ffcc00'
        ctx.shadowBlur = 15
        ctx.shadowColor = '#ffcc00'
        ctx.beginPath()
        for (let i = 0; i < 5; i++) {
          const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2
          const x = col.x + col.width/2 + Math.cos(angle) * col.width/2
          const y = col.y + col.height/2 + bounce + Math.sin(angle) * col.height/2
          if (i === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.closePath()
        ctx.fill()
        ctx.shadowBlur = 0
      }
    })
  }
  
  const drawParticles = (ctx) => {
    particlesRef.current.forEach(p => {
      ctx.fillStyle = p.color || `rgba(255, 255, 255, ${p.opacity})`
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
      ctx.fill()
      
      if (p.vx !== undefined) {
        p.x += p.vx
        p.y += p.vy
        p.opacity -= 0.02
      }
    })
  }
  
  // Start game
  const startGame = () => {
    setGameState('playing')
    setScore(0)
    setLives(3)
    setOxygen(100)
    setTime(0)
    playerRef.current = {
      x: 100,
      y: 300,
      width: 40,
      height: 60,
      velocityY: 0,
      velocityX: 0,
      isJumping: false,
      direction: 1,
      animation: 0
    }
    obstaclesRef.current = []
    collectiblesRef.current = []
    particlesRef.current = []
  }
  
  // Restart game
  const restartGame = () => {
    if (score > highScore) {
      const newHighScore = score
      setHighScore(newHighScore)
      localStorage.setItem('nbl2d-highscore', newHighScore.toString())
    }
    startGame()
  }
  
  // Level up
  useEffect(() => {
    if (score > 0 && score % 1000 === 0) {
      setLevel(prev => prev + 1)
    }
  }, [score])
  
  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-space-darker via-blue-950 to-black relative overflow-hidden">
      {/* Back Button */}
      <motion.button
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={onBack}
        className="absolute top-4 left-4 z-50 glass rounded-full p-3 hover:bg-white hover:bg-opacity-20 transition-all"
      >
        <ArrowLeft size={24} />
      </motion.button>
      
      {/* Game Canvas */}
      <div className="flex items-center justify-center min-h-screen">
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="border-4 border-cyan-500 rounded-lg shadow-2xl shadow-cyan-500/50"
          />
          
          {/* HUD Overlay */}
          {gameState === 'playing' && (
            <>
              {/* Top HUD */}
              <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
                {/* Score */}
                <div className="glass rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <Star className="text-yellow-400" size={20} />
                    <span className="font-bold text-xl">{score}</span>
                  </div>
                  <div className="text-xs opacity-75">Score</div>
                </div>
                
                {/* Lives */}
                <div className="glass rounded-xl p-3">
                  <div className="flex gap-1 mb-1">
                    {[...Array(3)].map((_, i) => (
                      <Heart
                        key={i}
                        size={20}
                        className={i < lives ? 'text-red-500 fill-red-500' : 'text-gray-600'}
                      />
                    ))}
                  </div>
                  <div className="text-xs opacity-75 text-center">Lives</div>
                </div>
                
                {/* Oxygen */}
                <div className="glass rounded-xl p-3 min-w-[200px]">
                  <div className="flex items-center gap-2 mb-2">
                    <Droplets className="text-cyan-400" size={20} />
                    <span className="font-bold">{Math.floor(oxygen)}%</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        oxygen > 50 ? 'bg-cyan-400' : oxygen > 25 ? 'bg-yellow-400' : 'bg-red-500'
                      }`}
                      style={{ width: `${oxygen}%` }}
                    />
                  </div>
                </div>
                
                {/* Time */}
                <div className="glass rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <Clock className="text-blue-400" size={20} />
                    <span className="font-bold font-mono">{Math.floor(time)}s</span>
                  </div>
                  <div className="text-xs opacity-75">Time</div>
                </div>
              </div>
              
              {/* Controls */}
              <div className="absolute bottom-4 left-4 glass rounded-xl p-3">
                <div className="text-xs space-y-1">
                  <div><span className="font-mono">←→</span> Move</div>
                  <div><span className="font-mono">↑↓</span> Swim</div>
                  <div><span className="font-mono">ESC</span> Pause</div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      
      {/* Menu Screen */}
      <AnimatePresence>
        {gameState === 'menu' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-80 backdrop-blur-sm"
          >
            <div className="glass rounded-2xl p-8 max-w-md text-center">
              <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                NBL 2D Training
              </h1>
              <p className="text-gray-300 mb-6">
                Navigate the underwater training pool, collect oxygen tanks, avoid obstacles, and survive as long as possible!
              </p>
              
              {highScore > 0 && (
                <div className="mb-6 glass rounded-xl p-4">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Trophy className="text-yellow-400" size={24} />
                    <span className="text-2xl font-bold">{highScore}</span>
                  </div>
                  <div className="text-sm opacity-75">High Score</div>
                </div>
              )}
              
              <button
                onClick={startGame}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold py-4 px-8 rounded-xl flex items-center justify-center gap-2 transition-all transform hover:scale-105"
              >
                <Play size={24} />
                Start Game
              </button>
            </div>
          </motion.div>
        )}
        
        {/* Game Over Screen */}
        {gameState === 'gameover' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-80 backdrop-blur-sm"
          >
            <div className="glass rounded-2xl p-8 max-w-md text-center">
              <h2 className="text-3xl font-bold mb-4 text-red-400">Mission Failed</h2>
              
              <div className="space-y-4 mb-6">
                <div className="glass rounded-xl p-4">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Star className="text-yellow-400" size={24} />
                    <span className="text-3xl font-bold">{score}</span>
                  </div>
                  <div className="text-sm opacity-75">Final Score</div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="glass rounded-xl p-3">
                    <div className="text-2xl font-bold">{Math.floor(time)}s</div>
                    <div className="text-xs opacity-75">Survived</div>
                  </div>
                  <div className="glass rounded-xl p-3">
                    <div className="text-2xl font-bold">{highScore}</div>
                    <div className="text-xs opacity-75">Best</div>
                  </div>
                </div>
              </div>
              
              <button
                onClick={restartGame}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold py-4 px-8 rounded-xl flex items-center justify-center gap-2 transition-all transform hover:scale-105"
              >
                <RotateCcw size={24} />
                Try Again
              </button>
            </div>
          </motion.div>
        )}
        
        {/* Paused Screen */}
        {gameState === 'paused' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm"
          >
            <div className="glass rounded-2xl p-8 text-center">
              <h2 className="text-3xl font-bold mb-4">Paused</h2>
              <p className="text-gray-300 mb-6">Press ESC to continue</p>
              <button
                onClick={() => setGameState('playing')}
                className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold py-3 px-6 rounded-xl transition-all"
              >
                Resume
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default NBL2DGame
