import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Trophy, Zap, Target, Star, Play, RotateCcw } from 'lucide-react'

const SpaceShooter = ({ onBack }) => {
  const canvasRef = useRef(null)
  const [gameState, setGameState] = useState('menu')
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(3)
  const [level, setLevel] = useState(1)
  const [highScore, setHighScore] = useState(() => {
    const saved = localStorage.getItem('space-shooter-highscore')
    return saved ? parseInt(saved) : 0
  })
  
  const playerRef = useRef({ x: 100, y: 250, width: 50, height: 40, speed: 7 })
  const bulletsRef = useRef([])
  const enemiesRef = useRef([])
  const explosionsRef = useRef([])
  const starsRef = useRef([])
  const keysRef = useRef({})
  
  const CANVAS_WIDTH = 1200
  const CANVAS_HEIGHT = 600
  
  // Initialize stars background
  useEffect(() => {
    for (let i = 0; i < 100; i++) {
      starsRef.current.push({
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * CANVAS_HEIGHT,
        size: Math.random() * 2,
        speed: Math.random() * 2 + 1
      })
    }
  }, [])
  
  // Game loop
  useEffect(() => {
    if (gameState !== 'playing') return
    
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    let animationId
    let lastSpawn = Date.now()
    
    const gameLoop = () => {
      // Clear
      ctx.fillStyle = '#000000'
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
      
      // Draw stars
      drawStars(ctx)
      
      // Update
      updatePlayer()
      updateBullets()
      updateEnemies()
      updateExplosions()
      
      // Draw
      drawPlayer(ctx)
      drawBullets(ctx)
      drawEnemies(ctx)
      drawExplosions(ctx)
      
      // Spawn enemies
      if (Date.now() - lastSpawn > 1000 / level) {
        spawnEnemy()
        lastSpawn = Date.now()
      }
      
      // Check collisions
      checkCollisions()
      
      if (lives <= 0) {
        setGameState('gameover')
        return
      }
      
      animationId = requestAnimationFrame(gameLoop)
    }
    
    animationId = requestAnimationFrame(gameLoop)
    return () => cancelAnimationFrame(animationId)
  }, [gameState, lives, level])
  
  // Keyboard
  useEffect(() => {
    const handleKeyDown = (e) => {
      keysRef.current[e.key] = true
      if (e.key === ' ') {
        shoot()
        e.preventDefault()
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
  
  const updatePlayer = () => {
    const player = playerRef.current
    if (keysRef.current['ArrowUp'] || keysRef.current['w']) player.y -= player.speed
    if (keysRef.current['ArrowDown'] || keysRef.current['s']) player.y += player.speed
    if (keysRef.current['ArrowLeft'] || keysRef.current['a']) player.x -= player.speed
    if (keysRef.current['ArrowRight'] || keysRef.current['d']) player.x += player.speed
    
    player.x = Math.max(0, Math.min(CANVAS_WIDTH - player.width, player.x))
    player.y = Math.max(0, Math.min(CANVAS_HEIGHT - player.height, player.y))
  }
  
  const shoot = () => {
    const player = playerRef.current
    bulletsRef.current.push({
      x: player.x + player.width,
      y: player.y + player.height / 2 - 2,
      width: 15,
      height: 4,
      speed: 12
    })
  }
  
  const updateBullets = () => {
    bulletsRef.current = bulletsRef.current.filter(b => {
      b.x += b.speed
      return b.x < CANVAS_WIDTH
    })
  }
  
  const spawnEnemy = () => {
    enemiesRef.current.push({
      x: CANVAS_WIDTH,
      y: Math.random() * (CANVAS_HEIGHT - 40),
      width: 40,
      height: 40,
      speed: 2 + level * 0.5,
      health: 1 + Math.floor(level / 3),
      type: Math.random() > 0.7 ? 'boss' : 'normal'
    })
  }
  
  const updateEnemies = () => {
    enemiesRef.current = enemiesRef.current.filter(e => {
      e.x -= e.speed
      return e.x > -e.width
    })
  }
  
  const updateExplosions = () => {
    explosionsRef.current = explosionsRef.current.filter(exp => {
      exp.radius += 2
      exp.opacity -= 0.05
      return exp.opacity > 0
    })
  }
  
  const checkCollisions = () => {
    // Bullets vs Enemies
    bulletsRef.current.forEach((bullet, bi) => {
      enemiesRef.current.forEach((enemy, ei) => {
        if (checkCollision(bullet, enemy)) {
          enemy.health--
          bulletsRef.current.splice(bi, 1)
          
          if (enemy.health <= 0) {
            createExplosion(enemy.x, enemy.y)
            enemiesRef.current.splice(ei, 1)
            setScore(prev => prev + (enemy.type === 'boss' ? 200 : 100))
          }
        }
      })
    })
    
    // Player vs Enemies
    const player = playerRef.current
    enemiesRef.current.forEach((enemy, ei) => {
      if (checkCollision(player, enemy)) {
        createExplosion(enemy.x, enemy.y)
        enemiesRef.current.splice(ei, 1)
        setLives(prev => prev - 1)
      }
    })
  }
  
  const checkCollision = (a, b) => {
    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y
  }
  
  const createExplosion = (x, y) => {
    explosionsRef.current.push({ x, y, radius: 5, opacity: 1 })
  }
  
  const drawStars = (ctx) => {
    starsRef.current.forEach(star => {
      star.x -= star.speed
      if (star.x < 0) star.x = CANVAS_WIDTH
      
      ctx.fillStyle = `rgba(255, 255, 255, ${star.size / 2})`
      ctx.fillRect(star.x, star.y, star.size, star.size)
    })
  }
  
  const drawPlayer = (ctx) => {
    const p = playerRef.current
    
    // Ship body
    ctx.fillStyle = '#00ffff'
    ctx.beginPath()
    ctx.moveTo(p.x + p.width, p.y + p.height / 2)
    ctx.lineTo(p.x, p.y)
    ctx.lineTo(p.x + 10, p.y + p.height / 2)
    ctx.lineTo(p.x, p.y + p.height)
    ctx.closePath()
    ctx.fill()
    
    // Cockpit
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(p.x + 20, p.y + p.height / 2, 8, 0, Math.PI * 2)
    ctx.fill()
    
    // Engine glow
    ctx.shadowBlur = 20
    ctx.shadowColor = '#00ffff'
    ctx.fillStyle = '#00ffff'
    ctx.fillRect(p.x - 10, p.y + p.height / 2 - 5, 10, 10)
    ctx.shadowBlur = 0
  }
  
  const drawBullets = (ctx) => {
    ctx.fillStyle = '#ffff00'
    ctx.shadowBlur = 10
    ctx.shadowColor = '#ffff00'
    bulletsRef.current.forEach(b => {
      ctx.fillRect(b.x, b.y, b.width, b.height)
    })
    ctx.shadowBlur = 0
  }
  
  const drawEnemies = (ctx) => {
    enemiesRef.current.forEach(e => {
      if (e.type === 'boss') {
        ctx.fillStyle = '#ff0000'
        ctx.fillRect(e.x, e.y, e.width, e.height)
        ctx.fillStyle = '#ff6600'
        ctx.fillRect(e.x + 5, e.y + 5, e.width - 10, e.height - 10)
      } else {
        ctx.fillStyle = '#ff6600'
        ctx.beginPath()
        ctx.moveTo(e.x, e.y + e.height / 2)
        ctx.lineTo(e.x + e.width, e.y)
        ctx.lineTo(e.x + e.width - 10, e.y + e.height / 2)
        ctx.lineTo(e.x + e.width, e.y + e.height)
        ctx.closePath()
        ctx.fill()
      }
      
      // Health bar
      if (e.health > 1) {
        ctx.fillStyle = '#ff0000'
        ctx.fillRect(e.x, e.y - 10, e.width, 4)
        ctx.fillStyle = '#00ff00'
        ctx.fillRect(e.x, e.y - 10, (e.width * e.health) / (1 + Math.floor(level / 3)), 4)
      }
    })
  }
  
  const drawExplosions = (ctx) => {
    explosionsRef.current.forEach(exp => {
      ctx.strokeStyle = `rgba(255, 100, 0, ${exp.opacity})`
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(exp.x, exp.y, exp.radius, 0, Math.PI * 2)
      ctx.stroke()
      
      ctx.strokeStyle = `rgba(255, 200, 0, ${exp.opacity})`
      ctx.beginPath()
      ctx.arc(exp.x, exp.y, exp.radius / 2, 0, Math.PI * 2)
      ctx.stroke()
    })
  }
  
  const startGame = () => {
    setGameState('playing')
    setScore(0)
    setLives(3)
    setLevel(1)
    playerRef.current = { x: 100, y: 250, width: 50, height: 40, speed: 7 }
    bulletsRef.current = []
    enemiesRef.current = []
    explosionsRef.current = []
  }
  
  const restartGame = () => {
    if (score > highScore) {
      setHighScore(score)
      localStorage.setItem('space-shooter-highscore', score.toString())
    }
    startGame()
  }
  
  useEffect(() => {
    if (score > 0 && score % 500 === 0) {
      setLevel(prev => prev + 1)
    }
  }, [score])
  
  return (
    <div className="w-full min-h-screen bg-black relative overflow-hidden">
      <motion.button
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={onBack}
        className="absolute top-4 left-4 z-50 glass rounded-full p-3 hover:bg-white hover:bg-opacity-20 transition-all"
      >
        <ArrowLeft size={24} />
      </motion.button>
      
      <div className="flex items-center justify-center min-h-screen">
        <div className="relative">
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="border-4 border-cyan-500 rounded-lg shadow-2xl shadow-cyan-500/50"
          />
          
          {gameState === 'playing' && (
            <div className="absolute top-4 left-4 right-4 flex justify-between">
              <div className="glass rounded-xl p-3">
                <div className="flex items-center gap-2">
                  <Star className="text-yellow-400" size={20} />
                  <span className="font-bold text-xl">{score}</span>
                </div>
              </div>
              
              <div className="glass rounded-xl p-3">
                <div className="flex gap-2">
                  {[...Array(lives)].map((_, i) => (
                    <div key={i} className="w-6 h-6 bg-red-500 rounded-full"></div>
                  ))}
                </div>
              </div>
              
              <div className="glass rounded-xl p-3">
                <div className="flex items-center gap-2">
                  <Target className="text-cyan-400" size={20} />
                  <span className="font-bold">Level {level}</span>
                </div>
              </div>
            </div>
          )}
          
          {gameState === 'playing' && (
            <div className="absolute bottom-4 left-4 glass rounded-xl p-3 text-xs">
              <div>WASD / Arrows: Move</div>
              <div>Space: Shoot</div>
            </div>
          )}
        </div>
      </div>
      
      <AnimatePresence>
        {gameState === 'menu' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-80"
          >
            <div className="glass rounded-2xl p-8 max-w-md text-center">
              <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                Space Shooter
              </h1>
              <p className="text-gray-300 mb-6">
                Destroy enemy ships and survive as long as possible!
              </p>
              
              {highScore > 0 && (
                <div className="mb-6 glass rounded-xl p-4">
                  <div className="flex items-center justify-center gap-2">
                    <Trophy className="text-yellow-400" size={24} />
                    <span className="text-2xl font-bold">{highScore}</span>
                  </div>
                </div>
              )}
              
              <button
                onClick={startGame}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold py-4 px-8 rounded-xl flex items-center justify-center gap-2"
              >
                <Play size={24} />
                Start Game
              </button>
            </div>
          </motion.div>
        )}
        
        {gameState === 'gameover' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-80"
          >
            <div className="glass rounded-2xl p-8 max-w-md text-center">
              <h2 className="text-3xl font-bold mb-4 text-red-400">Game Over</h2>
              
              <div className="glass rounded-xl p-4 mb-6">
                <div className="flex items-center justify-center gap-2">
                  <Star className="text-yellow-400" size={24} />
                  <span className="text-3xl font-bold">{score}</span>
                </div>
              </div>
              
              <button
                onClick={restartGame}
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

export default SpaceShooter
