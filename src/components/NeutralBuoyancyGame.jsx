import { useState, useEffect, useRef, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useGLTF, OrbitControls } from '@react-three/drei'
import { motion, AnimatePresence } from 'framer-motion'
import * as THREE from 'three'
import { 
  ArrowLeft, Plus, Minus, Play, RotateCcw, Trophy, Info, 
  Wrench, Moon, Target, DoorOpen, CheckCircle, Droplets, 
  Gauge, Clock, X, Zap, Award, AlertTriangle, Book
} from 'lucide-react'
import { 
  PoolArena,
  EnhancedAstronaut, 
  PistolGripTool, 
  ISSTrainingModule, 
  HandrailSystem, 
  RepairPanel, 
  LunarSamples, 
  HatchEntry 
} from './GameModels'
import { ThirdPersonController } from './PlayerController'

// Astronaut 3D Model
const AstronautModel = ({ position, rotation, isNeutral, velocity, gameMode, taskProgress }) => {
  const groupRef = useRef()
  const { scene } = useGLTF('/models/iss/meetme.glb')
  const clonedScene = useRef()
  
  useEffect(() => {
    if (scene && !clonedScene.current) {
      clonedScene.current = scene.clone()
      clonedScene.current.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true
          child.receiveShadow = true
          if (child.material) {
            child.material = child.material.clone()
            // Enhance material for better visibility
            child.material.metalness = Math.min(child.material.metalness || 0, 0.3)
            child.material.roughness = Math.max(child.material.roughness || 0.5, 0.4)
            if (child.material.color) {
              child.material.color.multiplyScalar(1.2) // Brighten colors
            }
          }
        }
      })
    }
  }, [scene])
  
  useFrame((state) => {
    if (groupRef.current) {
      const t = state.clock.elapsedTime
      if (gameMode === 'buoyancy') {
        groupRef.current.rotation.y = Math.sin(t * 0.5) * 0.2
        groupRef.current.position.y = position[1] + Math.sin(t * 2) * 0.03
      } else if (gameMode === 'lunar') {
        groupRef.current.rotation.y = rotation
      }
    }
  })
  
  useEffect(() => {
    if (clonedScene.current) {
      clonedScene.current.traverse((child) => {
        if (child.isMesh && child.material) {
          if (isNeutral) {
            child.material.emissive = new THREE.Color(0x00ff88)
            child.material.emissiveIntensity = 0.5
          } else if (gameMode === 'lunar') {
            child.material.emissive = new THREE.Color(0xffaa00)
            child.material.emissiveIntensity = 0.3
          } else {
            child.material.emissive = new THREE.Color(0x000000)
            child.material.emissiveIntensity = 0
          }
        }
      })
    }
  }, [isNeutral, gameMode])
  
  return (
    <group ref={groupRef} position={position} rotation={[0, rotation, 0]}>
      {clonedScene.current && <primitive object={clonedScene.current} scale={0.8} />}
      
      {/* Rim lighting for better visibility */}
      <pointLight position={[2, 1, 2]} intensity={0.8} color="#ffffff" distance={5} />
      <pointLight position={[-2, 1, 2]} intensity={0.8} color="#88ccff" distance={5} />
      <pointLight position={[0, -1, 2]} intensity={0.5} color="#ffffff" distance={4} />
      
      {isNeutral && gameMode === 'buoyancy' && (
        <>
          <pointLight position={[0, 1, 0]} intensity={2.5} color="#00ff88" distance={5} />
          <mesh position={[0, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1, 1.3, 32]} />
            <meshBasicMaterial color="#00ff88" transparent opacity={0.7} side={THREE.DoubleSide} />
          </mesh>
        </>
      )}
      {taskProgress > 0 && taskProgress < 100 && (
        <mesh position={[0, 2, 0]}>
          <ringGeometry args={[0.4, 0.5, 32, 1, 0, (taskProgress / 100) * Math.PI * 2]} />
          <meshBasicMaterial color="#ffcc00" side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  )
}

// Underwater Environment
const UnderwaterEnvironment = ({ gameMode, children }) => {
  const bubblesRef = useRef()
  const isLunar = gameMode === 'lunar'
  const particleCount = 200
  const positions = new Float32Array(particleCount * 3)
  
  for (let i = 0; i < particleCount * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * 40
    positions[i + 1] = (Math.random() - 0.5) * 25
    positions[i + 2] = (Math.random() - 0.5) * 40
  }
  
  useFrame((state) => {
    if (bubblesRef.current && !isLunar) {
      // Smooth rising bubbles animation
      const positions = bubblesRef.current.geometry.attributes.position.array
      for (let i = 1; i < positions.length; i += 3) {
        positions[i] += 0.01 // Slow, smooth rise
        if (positions[i] > 12) positions[i] = -12
      }
      bubblesRef.current.geometry.attributes.position.needsUpdate = true
      
      // Gentle rotation for natural movement
      bubblesRef.current.rotation.y = state.clock.elapsedTime * 0.02
    }
  })
  
  return (
    <>
      {/* Clean underwater lighting */}
      <ambientLight intensity={isLunar ? 0.6 : 0.7} />
      <directionalLight 
        position={[15, 20, 10]} 
        intensity={isLunar ? 1.2 : 1.8} 
        color={isLunar ? '#fff' : '#5eb3e6'} 
        castShadow 
      />
      <directionalLight position={[-10, 15, -5]} intensity={0.6} color="#7ac5e8" />
      <pointLight position={[0, 10, 0]} intensity={1.2} color={isLunar ? '#fff' : '#4db8e8'} />
      <pointLight position={[0, 0, 10]} intensity={0.8} color="#a8d8f0" />
      <spotLight 
        position={[0, 15, 5]} 
        angle={0.5} 
        penumbra={0.5} 
        intensity={1.2} 
        color="#b8e6f5"
        castShadow
      />
      
      {!isLunar ? (
        <>
          {/* Clean underwater atmosphere */}
          <fog attach="fog" args={['#0a4d68', 15, 45]} />
          
          {/* Smooth rising bubbles */}
          <points ref={bubblesRef}>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" count={particleCount} array={positions} itemSize={3} />
            </bufferGeometry>
            <pointsMaterial size={0.12} color="#ffffff" transparent opacity={0.6} sizeAttenuation />
          </points>
          
          {/* Underwater light rays - subtle and clean */}
          {[-8, 0, 8].map((x, i) => (
            <mesh key={i} position={[x, 8, -15]} rotation={[0, 0, 0]}>
              <planeGeometry args={[2, 20]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.04} side={THREE.DoubleSide} />
            </mesh>
          ))}
        </>
      ) : (
        <>
          <mesh position={[0, -12, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[50, 50]} />
            <meshStandardMaterial color="#4a4a5a" roughness={1} />
          </mesh>
          {Array.from({ length: 8 }).map((_, i) => (
            <mesh key={i} position={[-15 + (i % 4) * 10, -11.8, -10 + Math.floor(i / 4) * 10]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[1, 32]} />
              <meshStandardMaterial color="#3a3a4a" />
            </mesh>
          ))}
          <points>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" count={particleCount} array={positions} itemSize={3} />
            </bufferGeometry>
            <pointsMaterial size={0.1} color="#fff" />
          </points>
          <mesh position={[12, 12, -20]}>
            <sphereGeometry args={[3, 32, 32]} />
            <meshStandardMaterial color="#4da6ff" emissive="#06f" emissiveIntensity={0.6} />
          </mesh>
        </>
      )}
      {children}
    </>
  )
}

// Training Objects
const TrainingObjects = ({ gameMode, hatchPosition, repairWires, handrailCheckpoints, lunarSamples }) => {
  if (gameMode === 'buoyancy') {
    return (
      <group position={[8, 0, -5]}>
        <mesh castShadow>
          <boxGeometry args={[2, 3, 0.5]} />
          <meshStandardMaterial color="#666" metalness={0.7} roughness={0.3} />
        </mesh>
        <pointLight position={[0, 0, 1]} intensity={0.8} color="#fc0" />
      </group>
    )
  }
  
  if (gameMode === 'hatch') {
    const hatchY = (hatchPosition - 50) / 25
    return (
      <group position={[10, hatchY, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.8, 5, 4]} />
          <meshStandardMaterial color="#555" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.5, 2.5, 2.5]} />
          <meshStandardMaterial color="#000" />
        </mesh>
        <pointLight position={[0, 0, 2]} intensity={1} color="#fc0" />
      </group>
    )
  }
  
  if (gameMode === 'repair') {
    return (
      <group position={[8, 0, -8]}>
        <mesh castShadow>
          <boxGeometry args={[4, 3, 0.3]} />
          <meshStandardMaterial color="#444" metalness={0.6} roughness={0.4} />
        </mesh>
        {repairWires.map((wire, i) => (
          <group key={wire.id} position={[-1.5 + i * 1, 0, 0.2]}>
            <mesh position={[0, 0.8, 0]}>
              <sphereGeometry args={[0.15, 16, 16]} />
              <meshStandardMaterial color={wire.color} emissive={wire.color} emissiveIntensity={wire.connected ? 0.8 : 0.3} />
            </mesh>
            <mesh position={[0, -0.8, 0]}>
              <sphereGeometry args={[0.15, 16, 16]} />
              <meshStandardMaterial color={wire.color} emissive={wire.color} emissiveIntensity={wire.connected ? 0.8 : 0.2} />
            </mesh>
            {wire.connected && (
              <mesh>
                <cylinderGeometry args={[0.03, 0.03, 1.6, 8]} />
                <meshStandardMaterial color={wire.color} emissive={wire.color} emissiveIntensity={0.7} />
              </mesh>
            )}
          </group>
        ))}
      </group>
    )
  }
  
  if (gameMode === 'handrail') {
    return (
      <group position={[0, 0, -8]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.12, 0.12, 25, 16]} />
          <meshStandardMaterial color="#888" metalness={0.9} roughness={0.1} />
        </mesh>
        {handrailCheckpoints.map((cp, i) => (
          <group key={cp.id} position={[-10 + i * 5, 0, 0]}>
            <mesh>
              <sphereGeometry args={[0.4, 16, 16]} />
              <meshStandardMaterial color={cp.reached ? "#0f8" : "#fc0"} emissive={cp.reached ? "#0f8" : "#fc0"} emissiveIntensity={cp.reached ? 1 : 0.6} />
            </mesh>
            <pointLight intensity={1.5} color={cp.reached ? "#0f8" : "#fc0"} distance={3} />
          </group>
        ))}
      </group>
    )
  }
  
  if (gameMode === 'lunar') {
    return (
      <group>
        {lunarSamples.map((sample, i) => (
          !sample.collected && (
            <group key={sample.id} position={[-15 + i * 7, -11, -5]}>
              <mesh castShadow>
                <dodecahedronGeometry args={[0.4, 1]} />
                <meshStandardMaterial color="#fa0" emissive="#fd0" emissiveIntensity={0.9} metalness={0.6} roughness={0.3} />
              </mesh>
              <pointLight position={[0, 0.8, 0]} intensity={2} color="#fd0" distance={3} />
            </group>
          )
        ))}
      </group>
    )
  }
  
  return null
}

useGLTF.preload('/models/iss/meetme.glb')

const NeutralBuoyancyGame = ({ onBack }) => {
  const [gameState, setGameState] = useState('intro')
  const [gameMode, setGameMode] = useState(null)
  const [weights, setWeights] = useState(50)
  const [astronautY, setAstronautY] = useState(0)
  const [astronautX, setAstronautX] = useState(0)
  const [astronautZ, setAstronautZ] = useState(0)
  const [astronautRotation, setAstronautRotation] = useState(0)
  const [velocity, setVelocity] = useState(0)
  const [score, setScore] = useState(0)
  const [totalScore, setTotalScore] = useState(0)
  const [timeElapsed, setTimeElapsed] = useState(0)
  const [oxygen, setOxygen] = useState(100)
  const [taskProgress, setTaskProgress] = useState(0)
  const [isNeutral, setIsNeutral] = useState(false)
  const [buoyancyMeter, setBuoyancyMeter] = useState('neutral')
  const [completedTasks, setCompletedTasks] = useState([])
  const [showTaskComplete, setShowTaskComplete] = useState(false)
  const [completionMessage, setCompletionMessage] = useState('')
  const [showTutorial, setShowTutorial] = useState(false)
  const [showRules, setShowRules] = useState(false)
  const [hatchPosition, setHatchPosition] = useState(50)
  const [hatchCollisions, setHatchCollisions] = useState(0)
  const [repairWires, setRepairWires] = useState([])
  const [selectedWire, setSelectedWire] = useState(null)
  const [connectedWires, setConnectedWires] = useState(0)
  const [handrailCheckpoints, setHandrailCheckpoints] = useState([])
  const [handrailProgress, setHandrailProgress] = useState(0)
  const [driftCount, setDriftCount] = useState(0)
  const [lunarSamples, setLunarSamples] = useState([])
  const [collectedSamples, setCollectedSamples] = useState(0)
  
  const keysPressed = useRef({})
  
  const PHYSICS = {
    astronautMass: 80,
    suitMass: 120,
    waterDensity: 1000,
    astronautVolume: 0.25,
    gravity: 9.81,
    dragCoefficient: 0.5,
    timeStep: 0.1,
    neutralTolerance: 1.5,
    moveSpeed: 0.08
  }
  
  useEffect(() => {
    if (gameMode === 'repair') {
      setRepairWires(['#f44', '#4f4', '#44f', '#ff4'].map((color, i) => ({ id: i, color, connected: false })))
      setConnectedWires(0)
    } else if (gameMode === 'handrail') {
      setHandrailCheckpoints(Array.from({ length: 5 }, (_, i) => ({ id: i, x: -10 + i * 5, reached: false })))
      setHandrailProgress(0)
      setDriftCount(0)
    } else if (gameMode === 'lunar') {
      setLunarSamples(Array.from({ length: 5 }, (_, i) => ({ id: i, x: -15 + i * 7, collected: false })))
      setCollectedSamples(0)
      setAstronautY(-11)
    }
  }, [gameMode])
  
  useEffect(() => {
    const handleKeyDown = (e) => {
      keysPressed.current[e.key] = true
      if (gameMode === 'hatch' && gameState === 'training') {
        if (e.key === 'ArrowUp') setHatchPosition(prev => Math.max(0, prev - 5))
        if (e.key === 'ArrowDown') setHatchPosition(prev => Math.min(100, prev + 5))
      }
      if (gameMode === 'repair' && gameState === 'training' && e.key >= '1' && e.key <= '4') {
        const idx = parseInt(e.key) - 1
        if (idx < repairWires.length && !repairWires[idx].connected) {
          if (selectedWire === null) {
            setSelectedWire(idx)
          } else if (selectedWire === idx) {
            const newWires = [...repairWires]
            newWires[idx].connected = true
            setRepairWires(newWires)
            setConnectedWires(prev => prev + 1)
            setSelectedWire(null)
            if (connectedWires + 1 >= 4) setTimeout(() => completeTrainingTask(), 500)
          }
        }
      }
    }
    const handleKeyUp = (e) => { keysPressed.current[e.key] = false }
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [gameMode, gameState, repairWires, selectedWire, connectedWires])
  
  useEffect(() => {
    if (gameState === 'buoyancy' || gameState === 'training' || gameState === 'lunar') {
      const interval = setInterval(() => {
        setTimeElapsed(prev => prev + 0.1)
        setOxygen(prev => {
          const newOxygen = Math.max(0, prev - 0.04)
          if (newOxygen === 0) handleOxygenDepletion()
          return newOxygen
        })
        updatePhysics()
      }, 100)
      return () => clearInterval(interval)
    }
  }, [gameState, weights, velocity, astronautY, astronautX, astronautZ, gameMode])
  
  const updatePhysics = () => {
    if (gameMode === 'lunar') {
      handleLunarMovement()
      return
    }
    
    const totalMass = PHYSICS.astronautMass + PHYSICS.suitMass + weights
    const buoyancyForce = PHYSICS.waterDensity * PHYSICS.astronautVolume * PHYSICS.gravity
    const weightForce = totalMass * PHYSICS.gravity
    const netForce = buoyancyForce - weightForce
    const dragForce = -PHYSICS.dragCoefficient * velocity * Math.abs(velocity)
    const acceleration = (netForce + dragForce) / totalMass
    const newVelocity = velocity + acceleration * PHYSICS.timeStep
    let newY = astronautY + newVelocity * 0.5
    
    if (newY <= -11 && gameState === 'buoyancy') {
      triggerLunarMode()
      return
    }
    
    newY = Math.max(-11, Math.min(10, newY))
    setVelocity(newVelocity)
    setAstronautY(newY)
    
    if (netForce > 100) setBuoyancyMeter('floating')
    else if (netForce < -100) setBuoyancyMeter('sinking')
    else setBuoyancyMeter('neutral')
    
    const isInNeutralZone = Math.abs(newY) < PHYSICS.neutralTolerance
    setIsNeutral(isInNeutralZone)
    
    if (gameState === 'buoyancy' && isInNeutralZone) {
      setTaskProgress(prev => {
        const newProgress = Math.min(100, prev + 0.6)
        if (newProgress >= 100) completeBuoyancyChallenge()
        return newProgress
      })
    } else if (gameState === 'buoyancy') {
      setTaskProgress(prev => Math.max(0, prev - 0.3))
    }
    
    if (gameState === 'training') handleTrainingMovement()
  }
  
  const handleTrainingMovement = () => {
    if (gameMode === 'handrail') {
      let moveX = 0
      if (keysPressed.current['ArrowRight'] || keysPressed.current['d']) moveX = PHYSICS.moveSpeed
      if (keysPressed.current['ArrowLeft'] || keysPressed.current['a']) moveX = -PHYSICS.moveSpeed
      setAstronautX(prev => {
        const newX = Math.max(-12, Math.min(12, prev + moveX))
        handrailCheckpoints.forEach((cp, i) => {
          if (!cp.reached && Math.abs(newX - cp.x) < 1) {
            const newCps = [...handrailCheckpoints]
            newCps[i].reached = true
            setHandrailCheckpoints(newCps)
            setHandrailProgress(p => {
              const newP = p + 1
              if (newP >= 5) setTimeout(() => completeTrainingTask(), 500)
              return newP
            })
          }
        })
        if (Math.abs(astronautY) > 3) setDriftCount(prev => prev + 1)
        return newX
      })
      if (moveX !== 0) setAstronautRotation(moveX > 0 ? Math.PI / 2 : -Math.PI / 2)
    } else if (gameMode === 'hatch') {
      const hatchY = (hatchPosition - 50) / 25
      setAstronautX(prev => prev < 9 ? prev + 0.03 : prev)
      if (Math.abs(astronautX - 10) < 1.5) {
        if (Math.abs(astronautY - hatchY) < 1.2) {
          setTaskProgress(prev => {
            const newP = Math.min(100, prev + 2.5)
            if (newP >= 100) setTimeout(() => completeTrainingTask(), 500)
            return newP
          })
        } else if (Math.abs(astronautY - hatchY) < 2.5 && Math.random() > 0.96) {
          setHatchCollisions(prev => prev + 1)
          setTaskProgress(prev => Math.max(0, prev - 5))
        }
      }
    }
  }
  
  const handleLunarMovement = () => {
    let moveX = 0, moveZ = 0
    if (keysPressed.current['ArrowRight'] || keysPressed.current['d']) moveX = PHYSICS.moveSpeed * 0.7
    if (keysPressed.current['ArrowLeft'] || keysPressed.current['a']) moveX = -PHYSICS.moveSpeed * 0.7
    if (keysPressed.current['ArrowUp'] || keysPressed.current['w']) moveZ = -PHYSICS.moveSpeed * 0.7
    if (keysPressed.current['ArrowDown'] || keysPressed.current['s']) moveZ = PHYSICS.moveSpeed * 0.7
    
    setAstronautX(prev => Math.max(-18, Math.min(18, prev + moveX)))
    setAstronautZ(prev => Math.max(-10, Math.min(5, prev + moveZ)))
    if (moveX !== 0 || moveZ !== 0) setAstronautRotation(Math.atan2(moveX, -moveZ))
    
    lunarSamples.forEach((sample, i) => {
      if (!sample.collected) {
        const dist = Math.sqrt(Math.pow(astronautX - sample.x, 2) + Math.pow(astronautZ - (-5), 2))
        if (dist < 1.5) {
          const newSamples = [...lunarSamples]
          newSamples[i].collected = true
          setLunarSamples(newSamples)
          setCollectedSamples(prev => {
            const newC = prev + 1
            if (newC >= 5) setTimeout(() => completeLunarMode(), 500)
            return newC
          })
        }
      }
    })
  }
  
  const startBuoyancyChallenge = () => {
    setGameState('buoyancy')
    setGameMode('buoyancy')
    resetMissionState()
  }
  
  const startTrainingTask = (mode) => {
    setGameState('training')
    setGameMode(mode)
    resetMissionState()
  }
  
  const resetMissionState = () => {
    setTimeElapsed(0)
    setOxygen(100)
    setTaskProgress(0)
    setScore(0)
    setAstronautY(0)
    setAstronautX(0)
    setAstronautZ(0)
    setAstronautRotation(0)
    setVelocity(0)
    setHatchPosition(50)
    setHatchCollisions(0)
  }
  
  const completeBuoyancyChallenge = () => {
    const timeBonus = Math.max(0, 100 - Math.floor(timeElapsed))
    const oxygenBonus = Math.floor(oxygen / 2)
    const taskScore = 100 + timeBonus + oxygenBonus
    setScore(taskScore)
    setTotalScore(prev => prev + taskScore)
    setCompletedTasks(prev => [...prev, 'buoyancy'])
    setCompletionMessage(`🎯 Buoyancy Mastered! Score: ${taskScore}`)
    setShowTaskComplete(true)
    setTimeout(() => {
      setShowTaskComplete(false)
      setGameState('setup')
      setGameMode(null)
    }, 3000)
  }
  
  const completeTrainingTask = () => {
    const timeBonus = Math.max(0, 100 - Math.floor(timeElapsed))
    const oxygenBonus = Math.floor(oxygen / 2)
    let penalty = 0, taskName = ''
    if (gameMode === 'hatch') { penalty = hatchCollisions * 5; taskName = 'Hatch Entry' }
    else if (gameMode === 'handrail') { penalty = driftCount * 3; taskName = 'Handrail Navigation' }
    else if (gameMode === 'repair') taskName = 'Equipment Repair'
    
    const taskScore = Math.max(50, 100 + timeBonus + oxygenBonus - penalty)
    setScore(taskScore)
    setTotalScore(prev => prev + taskScore)
    setCompletedTasks(prev => [...prev, gameMode])
    setCompletionMessage(`✅ ${taskName} Complete! Score: ${taskScore}`)
    setShowTaskComplete(true)
    setTimeout(() => {
      setShowTaskComplete(false)
      setGameState('setup')
      setGameMode(null)
    }, 3000)
  }
  
  const triggerLunarMode = () => {
    setGameState('lunar')
    setGameMode('lunar')
    setTimeElapsed(0)
    setOxygen(100)
    setAstronautY(-11)
    setAstronautX(0)
    setAstronautZ(0)
  }
  
  const completeLunarMode = () => {
    const timeBonus = Math.max(0, 150 - Math.floor(timeElapsed))
    const oxygenBonus = Math.floor(oxygen / 2)
    const taskScore = 200 + timeBonus + oxygenBonus
    setScore(taskScore)
    setTotalScore(prev => prev + taskScore)
    setCompletedTasks(prev => [...prev, 'lunar'])
    setCompletionMessage(`🌙 Lunar Mission Complete! Bonus: ${taskScore}`)
    setShowTaskComplete(true)
    setTimeout(() => {
      setShowTaskComplete(false)
      setGameState('completed')
    }, 3000)
  }
  
  const handleOxygenDepletion = () => {
    setCompletionMessage('⚠️ Oxygen Depleted! Mission Failed')
    setShowTaskComplete(true)
    setTimeout(() => {
      setShowTaskComplete(false)
      setGameState('setup')
      setGameMode(null)
    }, 2500)
  }
  
  const resetGame = () => {
    setGameState('intro')
    setGameMode(null)
    setWeights(50)
    setAstronautY(0)
    setAstronautX(0)
    setAstronautZ(0)
    setVelocity(0)
    setTimeElapsed(0)
    setOxygen(100)
    setTaskProgress(0)
    setScore(0)
    setTotalScore(0)
    setIsNeutral(false)
    setCompletedTasks([])
  }
  
  const adjustWeights = (delta) => setWeights(prev => Math.max(0, Math.min(200, prev + delta)))
  
  const getOxygenColor = () => oxygen < 20 ? 'text-red-400 animate-pulse' : oxygen < 50 ? 'text-yellow-400' : 'text-green-400'
  const getOxygenBarColor = () => oxygen < 20 ? 'bg-red-500' : oxygen < 50 ? 'bg-yellow-500' : 'bg-green-500'
  
  return (
    <div className="w-full min-h-screen relative bg-space-darker">
      {/* Space Background - matches app style */}
      <div className="fixed inset-0 bg-gradient-to-b from-space-darker via-blue-950 to-black -z-10"></div>
      
      {/* Back Button */}
      <motion.button
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={onBack}
        className="absolute top-4 left-4 z-50 glass rounded-full p-3 hover:bg-white hover:bg-opacity-20 transition-all"
      >
        <ArrowLeft size={24} />
      </motion.button>

      {/* Game Rules Button */}
      {(gameState === 'intro' || gameState === 'setup') && (
        <motion.button
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => setShowRules(true)}
          className="absolute top-4 right-4 z-50 glass rounded-lg px-4 py-2 hover:bg-white hover:bg-opacity-20 transition-all flex items-center gap-2"
        >
          <Book size={20} />
          <span className="text-sm font-semibold">Game Rules</span>
        </motion.button>
      )}

      {/* Help Button during gameplay */}
      {(gameState === 'buoyancy' || gameState === 'training' || gameState === 'lunar') && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setShowTutorial(!showTutorial)}
          className="absolute top-4 right-4 z-50 glass rounded-lg px-4 py-2 hover:bg-white hover:bg-opacity-20 transition-all flex items-center gap-2"
        >
          <Info size={20} />
          <span className="text-sm font-semibold">Controls</span>
        </motion.button>
      )}

      {/* Game Rules Modal */}
      <AnimatePresence>
        {showRules && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80 p-4"
            onClick={() => setShowRules(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass rounded-2xl p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold">Game Rules & Tools</h2>
                <button
                  onClick={() => setShowRules(false)}
                  className="p-2 hover:bg-white hover:bg-opacity-10 rounded-full transition-all"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-6">
                {/* Objective */}
                <div className="glass rounded-xl p-6">
                  <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                    <Target className="text-blue-400" />
                    Primary Objective
                  </h3>
                  <p className="text-gray-300 leading-relaxed">
                    Complete all NASA training missions by mastering neutral buoyancy physics. Each mission tests different astronaut skills required for spacewalk operations.
                  </p>
                </div>

                {/* Game Rules */}
                <div className="glass rounded-xl p-6">
                  <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <AlertTriangle className="text-yellow-400" />
                    Core Rules
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs font-bold">1</span>
                      </div>
                      <div>
                        <p className="font-semibold text-white">Oxygen Management</p>
                        <p className="text-sm text-gray-400">Oxygen depletes continuously. Complete missions before it runs out or fail the mission.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs font-bold">2</span>
                      </div>
                      <div>
                        <p className="font-semibold text-white">Neutral Buoyancy</p>
                        <p className="text-sm text-gray-400">Adjust weights to balance buoyancy force with gravity. Stay in the green zone to progress.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs font-bold">3</span>
                      </div>
                      <div>
                        <p className="font-semibold text-white">Scoring System</p>
                        <p className="text-sm text-gray-400">Base score (100-200) + Time bonus + Oxygen bonus - Error penalties. Faster completion = higher score.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs font-bold">4</span>
                      </div>
                      <div>
                        <p className="font-semibold text-white">Secret Bonus Level</p>
                        <p className="text-sm text-gray-400">In buoyancy mode, intentionally sink to the bottom to unlock the Lunar Surface training mission!</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tools & Controls */}
                <div className="glass rounded-xl p-6">
                  <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <Wrench className="text-orange-400" />
                    Tools & Controls
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="bg-blue-500 bg-opacity-10 rounded-lg p-4">
                      <h4 className="font-semibold mb-2">Buoyancy Challenge</h4>
                      <div className="space-y-2 text-sm text-gray-300">
                        <p><kbd className="px-2 py-1 bg-gray-700 rounded text-xs">+</kbd> Add 5kg weight</p>
                        <p><kbd className="px-2 py-1 bg-gray-700 rounded text-xs">-</kbd> Remove 5kg weight</p>
                        <p className="text-xs text-gray-400 mt-2">Tool: Ballast control system (0-200kg range)</p>
                      </div>
                    </div>
                    <div className="bg-purple-500 bg-opacity-10 rounded-lg p-4">
                      <h4 className="font-semibold mb-2">Hatch Entry</h4>
                      <div className="space-y-2 text-sm text-gray-300">
                        <p><kbd className="px-2 py-1 bg-gray-700 rounded text-xs">↑</kbd> Move hatch up</p>
                        <p><kbd className="px-2 py-1 bg-gray-700 rounded text-xs">↓</kbd> Move hatch down</p>
                        <p className="text-xs text-gray-400 mt-2">Tool: Remote hatch positioning system</p>
                      </div>
                    </div>
                    <div className="bg-orange-500 bg-opacity-10 rounded-lg p-4">
                      <h4 className="font-semibold mb-2">Equipment Repair</h4>
                      <div className="space-y-2 text-sm text-gray-300">
                        <p><kbd className="px-2 py-1 bg-gray-700 rounded text-xs">1-4</kbd> Select wire (press twice to connect)</p>
                        <p className="text-xs text-gray-400 mt-2">Tool: Color-coded wire connection system</p>
                      </div>
                    </div>
                    <div className="bg-cyan-500 bg-opacity-10 rounded-lg p-4">
                      <h4 className="font-semibold mb-2">Handrail Navigation</h4>
                      <div className="space-y-2 text-sm text-gray-300">
                        <p><kbd className="px-2 py-1 bg-gray-700 rounded text-xs">← →</kbd> or <kbd className="px-2 py-1 bg-gray-700 rounded text-xs">A D</kbd> Move along rail</p>
                        <p className="text-xs text-gray-400 mt-2">Tool: Handrail grip system with checkpoints</p>
                      </div>
                    </div>
                    <div className="bg-yellow-500 bg-opacity-10 rounded-lg p-4 md:col-span-2">
                      <h4 className="font-semibold mb-2">Lunar Surface (Bonus)</h4>
                      <div className="space-y-2 text-sm text-gray-300">
                        <p><kbd className="px-2 py-1 bg-gray-700 rounded text-xs">WASD</kbd> or <kbd className="px-2 py-1 bg-gray-700 rounded text-xs">Arrow Keys</kbd> Move in all directions</p>
                        <p className="text-xs text-gray-400 mt-2">Tool: Low-gravity mobility system for sample collection</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Scoring Details */}
                <div className="glass rounded-xl p-6">
                  <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <Trophy className="text-yellow-400" />
                    Scoring Breakdown
                  </h3>
                  <div className="grid md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="font-semibold text-green-400 mb-2">Bonuses</p>
                      <ul className="space-y-1 text-gray-300">
                        <li>• Time bonus: up to +100 pts</li>
                        <li>• Oxygen bonus: up to +50 pts</li>
                        <li>• Perfect run: +50 pts</li>
                      </ul>
                    </div>
                    <div>
                      <p className="font-semibold text-red-400 mb-2">Penalties</p>
                      <ul className="space-y-1 text-gray-300">
                        <li>• Hatch collision: -5 pts each</li>
                        <li>• Handrail drift: -3 pts each</li>
                        <li>• Oxygen depletion: Mission fail</li>
                      </ul>
                    </div>
                    <div>
                      <p className="font-semibold text-blue-400 mb-2">Base Scores</p>
                      <ul className="space-y-1 text-gray-300">
                        <li>• Training missions: 100 pts</li>
                        <li>• Lunar bonus: 200 pts</li>
                        <li>• Maximum total: ~800 pts</li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Tips */}
                <div className="glass rounded-xl p-6">
                  <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <Zap className="text-cyan-400" />
                    Pro Tips
                  </h3>
                  <ul className="space-y-2 text-gray-300">
                    <li className="flex items-start gap-2">
                      <span className="text-cyan-400 mt-1">•</span>
                      <span>Start with 50kg weights and adjust in small increments for precise control</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-cyan-400 mt-1">•</span>
                      <span>Watch the physics display to understand force balance in real-time</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-cyan-400 mt-1">•</span>
                      <span>Complete missions quickly but carefully - speed bonuses are significant</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-cyan-400 mt-1">•</span>
                      <span>Monitor oxygen levels constantly - running out means instant failure</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-cyan-400 mt-1">•</span>
                      <span>The lunar bonus level is worth double points - don't miss it!</span>
                    </li>
                  </ul>
                </div>
              </div>

              <button
                onClick={() => setShowRules(false)}
                className="w-full mt-6 px-6 py-3 bg-blue-600 rounded-lg hover:bg-blue-700 transition-all font-semibold"
              >
                Got it! Let's Train
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tutorial Modal */}
      <AnimatePresence>
        {showTutorial && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80 p-4"
            onClick={() => setShowTutorial(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="glass rounded-2xl p-6 max-w-2xl w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-2xl font-bold">Mission Controls</h3>
                <button onClick={() => setShowTutorial(false)} className="p-2 hover:bg-white hover:bg-opacity-10 rounded-full">
                  <X size={20} />
                </button>
              </div>
              <div className="space-y-4">
                {gameMode === 'buoyancy' && (
                  <div className="bg-blue-500 bg-opacity-10 rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Buoyancy Challenge Controls</h4>
                    <p className="text-sm text-gray-300 mb-3">Adjust ballast weights to achieve neutral buoyancy. Stay in the green zone to complete the mission.</p>
                    <div className="flex gap-2">
                      <kbd className="px-3 py-2 bg-gray-700 rounded">+</kbd>
                      <span className="text-sm">Add 5kg weight</span>
                    </div>
                    <div className="flex gap-2 mt-2">
                      <kbd className="px-3 py-2 bg-gray-700 rounded">-</kbd>
                      <span className="text-sm">Remove 5kg weight</span>
                    </div>
                  </div>
                )}
                {gameMode === 'hatch' && (
                  <div className="bg-purple-500 bg-opacity-10 rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Hatch Entry Controls</h4>
                    <p className="text-sm text-gray-300 mb-3">Align the hatch opening with your position. The astronaut moves forward automatically.</p>
                    <div className="flex gap-2">
                      <kbd className="px-3 py-2 bg-gray-700 rounded">↑</kbd>
                      <kbd className="px-3 py-2 bg-gray-700 rounded">↓</kbd>
                      <span className="text-sm">Adjust hatch position</span>
                    </div>
                  </div>
                )}
                {gameMode === 'repair' && (
                  <div className="bg-orange-500 bg-opacity-10 rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Equipment Repair Controls</h4>
                    <p className="text-sm text-gray-300 mb-3">Connect all color-coded wires. Press a number key twice to complete the connection.</p>
                    <div className="flex gap-2">
                      <kbd className="px-3 py-2 bg-gray-700 rounded">1</kbd>
                      <kbd className="px-3 py-2 bg-gray-700 rounded">2</kbd>
                      <kbd className="px-3 py-2 bg-gray-700 rounded">3</kbd>
                      <kbd className="px-3 py-2 bg-gray-700 rounded">4</kbd>
                      <span className="text-sm">Select and connect wires</span>
                    </div>
                  </div>
                )}
                {gameMode === 'handrail' && (
                  <div className="bg-cyan-500 bg-opacity-10 rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Handrail Navigation Controls</h4>
                    <p className="text-sm text-gray-300 mb-3">Move along the handrail and reach all checkpoints. Stay close to avoid drifting.</p>
                    <div className="flex gap-2">
                      <kbd className="px-3 py-2 bg-gray-700 rounded">←</kbd>
                      <kbd className="px-3 py-2 bg-gray-700 rounded">→</kbd>
                      <span className="text-sm">or</span>
                      <kbd className="px-3 py-2 bg-gray-700 rounded">A</kbd>
                      <kbd className="px-3 py-2 bg-gray-700 rounded">D</kbd>
                    </div>
                  </div>
                )}
                {gameMode === 'lunar' && (
                  <div className="bg-yellow-500 bg-opacity-10 rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Lunar Surface Controls</h4>
                    <p className="text-sm text-gray-300 mb-3">🎉 BONUS MISSION! Collect all glowing rock samples on the lunar surface.</p>
                    <div className="flex gap-2">
                      <kbd className="px-3 py-2 bg-gray-700 rounded">WASD</kbd>
                      <span className="text-sm">or Arrow Keys to move</span>
                    </div>
                  </div>
                )}
              </div>
              <button
                onClick={() => setShowTutorial(false)}
                className="w-full mt-4 px-4 py-2 bg-blue-600 rounded-lg hover:bg-blue-700 transition-all"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Intro Screen */}
      <AnimatePresence>
        {gameState === 'intro' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center justify-center min-h-screen p-4"
          >
            <div className="glass rounded-2xl p-8 max-w-4xl w-full">
              <div className="text-center mb-8">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="inline-block mb-4"
                >
                  <Droplets size={64} className="text-blue-400" />
                </motion.div>
                <h1 className="text-4xl md:text-5xl font-bold mb-4">Welcome to the NBL!</h1>
                <p className="text-xl text-gray-300 mb-2">Neutral Buoyancy Laboratory Training</p>
                <p className="text-sm text-gray-400 max-w-2xl mx-auto">
                  NASA's 40-foot-deep pool where astronauts train for spacewalks by simulating weightlessness through neutral buoyancy
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                <div className="glass rounded-xl p-5 hover:bg-white hover:bg-opacity-5 transition-all">
                  <Target className="text-blue-400 mb-3" size={36} />
                  <h3 className="font-bold text-lg mb-2">Buoyancy Challenge</h3>
                  <p className="text-sm text-gray-300">Master the physics of neutral buoyancy</p>
                </div>
                <div className="glass rounded-xl p-5 hover:bg-white hover:bg-opacity-5 transition-all">
                  <Wrench className="text-purple-400 mb-3" size={36} />
                  <h3 className="font-bold text-lg mb-2">Training Missions</h3>
                  <p className="text-sm text-gray-300">Hatch entry, repair, and navigation</p>
                </div>
                <div className="glass rounded-xl p-5 hover:bg-white hover:bg-opacity-5 transition-all">
                  <Moon className="text-yellow-400 mb-3" size={36} />
                  <h3 className="font-bold text-lg mb-2">Lunar Dive Bonus</h3>
                  <p className="text-sm text-gray-300">Unlock secret lunar surface training</p>
                </div>
                <div className="glass rounded-xl p-5 hover:bg-white hover:bg-opacity-5 transition-all">
                  <Trophy className="text-green-400 mb-3" size={36} />
                  <h3 className="font-bold text-lg mb-2">Score & Compete</h3>
                  <p className="text-sm text-gray-300">Earn points for speed and accuracy</p>
                </div>
              </div>

              <button
                onClick={() => setGameState('setup')}
                className="w-full flex items-center justify-center gap-3 px-8 py-4 bg-blue-600 rounded-xl hover:bg-blue-700 transition-all font-bold text-lg"
              >
                <Play size={24} />
                Begin Training
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mission Selection */}
      <AnimatePresence>
        {gameState === 'setup' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center justify-center min-h-screen p-4"
          >
            <div className="glass rounded-2xl p-8 max-w-4xl w-full">
              <h2 className="text-3xl font-bold mb-6 text-center">Select Training Module</h2>

              {completedTasks.length > 0 && (
                <div className="glass rounded-xl p-4 mb-6 text-center">
                  <p className="text-2xl font-bold text-green-400 mb-1">Total Score: {totalScore}</p>
                  <p className="text-sm text-gray-400">Completed: {completedTasks.map(t => t.charAt(0).toUpperCase() + t.slice(1)).join(', ')}</p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <button
                  onClick={startBuoyancyChallenge}
                  disabled={completedTasks.includes('buoyancy')}
                  className={`glass rounded-xl p-6 transition-all ${completedTasks.includes('buoyancy') ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white hover:bg-opacity-5'}`}
                >
                  <Target className="text-blue-400 mb-3 mx-auto" size={48} />
                  <h3 className="font-bold text-xl mb-2">Buoyancy Challenge</h3>
                  <p className="text-sm text-gray-300 mb-2">Achieve perfect neutral buoyancy</p>
                  <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
                    <Clock size={14} />
                    <span>~30-60 seconds</span>
                  </div>
                  {completedTasks.includes('buoyancy') && (
                    <div className="flex items-center justify-center gap-2 text-green-400 mt-3">
                      <CheckCircle size={18} />
                      <span className="text-sm">Completed</span>
                    </div>
                  )}
                </button>

                <button
                  onClick={() => startTrainingTask('hatch')}
                  disabled={completedTasks.includes('hatch')}
                  className={`glass rounded-xl p-6 transition-all ${completedTasks.includes('hatch') ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white hover:bg-opacity-5'}`}
                >
                  <DoorOpen className="text-purple-400 mb-3 mx-auto" size={48} />
                  <h3 className="font-bold text-xl mb-2">Hatch Entry</h3>
                  <p className="text-sm text-gray-300 mb-2">Navigate through narrow opening</p>
                  <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
                    <Clock size={14} />
                    <span>~40-70 seconds</span>
                  </div>
                  {completedTasks.includes('hatch') && (
                    <div className="flex items-center justify-center gap-2 text-green-400 mt-3">
                      <CheckCircle size={18} />
                      <span className="text-sm">Completed</span>
                    </div>
                  )}
                </button>

                <button
                  onClick={() => startTrainingTask('repair')}
                  disabled={completedTasks.includes('repair')}
                  className={`glass rounded-xl p-6 transition-all ${completedTasks.includes('repair') ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white hover:bg-opacity-5'}`}
                >
                  <Wrench className="text-orange-400 mb-3 mx-auto" size={48} />
                  <h3 className="font-bold text-xl mb-2">Equipment Repair</h3>
                  <p className="text-sm text-gray-300 mb-2">Connect 4 color-coded wires</p>
                  <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
                    <Clock size={14} />
                    <span>~20-40 seconds</span>
                  </div>
                  {completedTasks.includes('repair') && (
                    <div className="flex items-center justify-center gap-2 text-green-400 mt-3">
                      <CheckCircle size={18} />
                      <span className="text-sm">Completed</span>
                    </div>
                  )}
                </button>

                <button
                  onClick={() => startTrainingTask('handrail')}
                  disabled={completedTasks.includes('handrail')}
                  className={`glass rounded-xl p-6 transition-all ${completedTasks.includes('handrail') ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white hover:bg-opacity-5'}`}
                >
                  <Target className="text-cyan-400 mb-3 mx-auto" size={48} />
                  <h3 className="font-bold text-xl mb-2">Handrail Navigation</h3>
                  <p className="text-sm text-gray-300 mb-2">Reach all 5 checkpoints</p>
                  <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
                    <Clock size={14} />
                    <span>~50-80 seconds</span>
                  </div>
                  {completedTasks.includes('handrail') && (
                    <div className="flex items-center justify-center gap-2 text-green-400 mt-3">
                      <CheckCircle size={18} />
                      <span className="text-sm">Completed</span>
                    </div>
                  )}
                </button>
              </div>

              {completedTasks.length >= 4 && (
                <div className="glass rounded-xl p-6 text-center">
                  <Trophy className="text-yellow-400 mx-auto mb-3" size={48} />
                  <h3 className="text-xl font-bold mb-2">All Missions Complete!</h3>
                  <p className="text-sm text-gray-300 mb-4">You've mastered all training modules!</p>
                  <button
                    onClick={() => setGameState('completed')}
                    className="px-8 py-3 bg-gradient-to-r from-yellow-600 to-orange-600 rounded-lg hover:from-yellow-700 hover:to-orange-700 transition-all font-bold"
                  >
                    View Final Results
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3D Game Canvas */}
      {(gameState === 'buoyancy' || gameState === 'training' || gameState === 'lunar') && (
        <div className="relative w-full h-screen bg-gradient-to-b from-space-darker to-blue-950">
          <Canvas 
            shadows 
            camera={{ 
              position: [0, 10, 25], 
              fov: 75,
              near: 0.1,
              far: 2000
            }}
            gl={{ 
              antialias: true,
              alpha: false,
              powerPreference: "high-performance"
            }}
          >
            <Suspense fallback={
              <mesh>
                <boxGeometry args={[2, 2, 2]} />
                <meshStandardMaterial color="#ff0000" />
              </mesh>
            }>
              <UnderwaterEnvironment gameMode={gameMode}>
                {/* Pool Arena Model - Main Environment */}
                <PoolArena gameMode={gameMode} />
                
                {/* Debug helper - shows pool is loading */}
                <axesHelper args={[20]} />
                <gridHelper args={[50, 50, '#00ff00', '#0088ff']} position={[0, 0, 0]} />
                
                {/* Third Person Player Controller - Unity-like */}
                <ThirdPersonController 
                  onPositionChange={(pos, rot, moving) => {
                    setAstronautX(pos.x)
                    setAstronautY(pos.y)
                    setAstronautZ(pos.z)
                    setAstronautRotation(rot)
                  }}
                >
                  {/* Enhanced Astronaut Model */}
                  <EnhancedAstronaut 
                    position={[0, 0, 0]} 
                    rotation={0} 
                    isNeutral={isNeutral} 
                    velocity={velocity} 
                    gameMode={gameMode} 
                    taskProgress={taskProgress} 
                  />
                </ThirdPersonController>
                
                {/* ISS Training Module in background */}
                <ISSTrainingModule position={[0, 0, -15]} />
                
                {/* Game-specific objects */}
                {gameMode === 'hatch' && (
                  <HatchEntry 
                    position={[10, 0, 0]} 
                    hatchPosition={hatchPosition} 
                    isOpen={Math.abs(hatchPosition - 50) < 5}
                  />
                )}
                
                {gameMode === 'repair' && (
                  <>
                    <RepairPanel position={[8, 0, -8]} wires={repairWires} />
                    <PistolGripTool position={[astronautX + 0.5, astronautY, astronautZ + 0.5]} rotation={[0, 0, 0]} active={taskProgress > 0} />
                  </>
                )}
                
                {gameMode === 'handrail' && (
                  <HandrailSystem 
                    points={[[-12, 0, -8], [12, 0, -8]]}
                    checkpoints={handrailCheckpoints}
                  />
                )}
                
                {gameMode === 'lunar' && (
                  <LunarSamples samples={lunarSamples} />
                )}
                
                {/* Fallback to original objects for buoyancy mode */}
                {gameMode === 'buoyancy' && (
                  <TrainingObjects gameMode={gameMode} hatchPosition={hatchPosition} repairWires={repairWires} handrailCheckpoints={handrailCheckpoints} lunarSamples={lunarSamples} />
                )}
              </UnderwaterEnvironment>
            </Suspense>
          </Canvas>

          {/* Controls HUD */}
          <div className="absolute top-4 left-4 glass rounded-xl p-4 max-w-xs">
            <h3 className="font-bold mb-2 text-sm flex items-center gap-2">
              <Zap size={16} className="text-yellow-400" /> Controls
            </h3>
            <div className="text-xs space-y-1 opacity-90">
              <div className="flex justify-between">
                <span>Move:</span>
                <span className="font-mono">W A S D / Arrows</span>
              </div>
              <div className="flex justify-between">
                <span>Up/Down:</span>
                <span className="font-mono">Space / Shift</span>
              </div>
              <div className="flex justify-between">
                <span>Rotate:</span>
                <span className="font-mono">A / D</span>
              </div>
              <div className="mt-2 text-yellow-300">
                🎮 Unity-style controls active!
              </div>
            </div>
          </div>

          {/* Position Debug */}
          <div className="absolute top-4 right-4 glass rounded-xl p-3 text-xs">
            <div className="font-mono">
              <div>X: {astronautX.toFixed(2)}</div>
              <div>Y: {astronautY.toFixed(2)}</div>
              <div>Z: {astronautZ.toFixed(2)}</div>
            </div>
          </div>

          {/* HUD Overlays - Matching app style */}
          <div className="absolute top-32 left-4 glass rounded-xl p-4 max-w-sm">
            <h3 className="font-bold mb-2 flex items-center gap-2">
              {gameMode === 'buoyancy' && <><Target size={18} className="text-blue-400" /> Buoyancy Challenge</>}
              {gameMode === 'hatch' && <><DoorOpen size={18} className="text-purple-400" /> Hatch Entry</>}
              {gameMode === 'repair' && <><Wrench size={18} className="text-orange-400" /> Equipment Repair</>}
              {gameMode === 'handrail' && <><Target size={18} className="text-cyan-400" /> Handrail Navigation</>}
              {gameMode === 'lunar' && <><Moon size={18} className="text-yellow-400" /> Lunar Surface</>}
            </h3>
            <p className="text-xs text-gray-300 mb-3">
              {gameMode === 'buoyancy' && 'Adjust weights to stay in neutral zone'}
              {gameMode === 'hatch' && 'Use ↑↓ to align hatch opening'}
              {gameMode === 'repair' && 'Press 1-4 twice to connect wires'}
              {gameMode === 'handrail' && 'Use ←→ to reach checkpoints'}
              {gameMode === 'lunar' && '🎉 BONUS! Collect all samples'}
            </p>
            {gameMode === 'hatch' && <p className="text-xs text-yellow-300">Progress: {taskProgress.toFixed(0)}% | Collisions: {hatchCollisions}</p>}
            {gameMode === 'repair' && selectedWire !== null && <p className="text-xs text-yellow-300">Wire {selectedWire + 1} selected!</p>}
            {gameMode === 'handrail' && <p className="text-xs text-cyan-300">Checkpoints: {handrailProgress}/5 | Drifts: {driftCount}</p>}
            {gameMode === 'lunar' && <p className="text-xs text-yellow-300">Samples: {collectedSamples}/5</p>}
          </div>

          {/* Status Panel */}
          <div className="absolute top-20 right-4 glass rounded-xl p-4 w-64">
            <h3 className="font-bold mb-3">Status</h3>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-400 flex items-center gap-1"><Droplets size={14} />Oxygen</span>
                  <span className={`font-mono ${getOxygenColor()}`}>{oxygen.toFixed(0)}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div className={`h-2 rounded-full transition-all ${getOxygenBarColor()}`} style={{ width: `${oxygen}%` }} />
                </div>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400 flex items-center gap-1"><Clock size={14} />Time</span>
                <span className="font-mono">{timeElapsed.toFixed(1)}s</span>
              </div>
              {gameMode === 'buoyancy' && (
                <>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400 flex items-center gap-1"><Gauge size={14} />Weights</span>
                    <span className="font-mono">{weights} kg</span>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => adjustWeights(-5)} className="flex-1 px-2 py-1 bg-red-600 bg-opacity-50 rounded hover:bg-opacity-70 text-sm"><Minus size={14} /></button>
                    <button onClick={() => adjustWeights(5)} className="flex-1 px-2 py-1 bg-green-600 bg-opacity-50 rounded hover:bg-opacity-70 text-sm"><Plus size={14} /></button>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Status</span>
                    <span className={isNeutral ? 'text-green-400' : 'text-yellow-400'}>{isNeutral ? '✓ Neutral' : buoyancyMeter}</span>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-400">Progress</span>
                      <span className="font-mono">{taskProgress.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div className="bg-green-500 h-2 rounded-full transition-all" style={{ width: `${taskProgress}%` }} />
                    </div>
                  </div>
                </>
              )}
              <button onClick={() => { setGameState('setup'); setGameMode(null) }} className="w-full px-3 py-2 bg-gray-600 bg-opacity-50 rounded hover:bg-opacity-70 text-sm flex items-center justify-center gap-2 mt-2">
                <RotateCcw size={14} />Back to Menu
              </button>
            </div>
          </div>

          {/* Buoyancy Meter */}
          {gameMode === 'buoyancy' && (
            <div className="absolute bottom-4 left-4 glass rounded-xl p-3 flex items-center gap-3">
              <Gauge size={24} className={buoyancyMeter === 'floating' ? 'text-blue-400' : buoyancyMeter === 'sinking' ? 'text-red-400' : 'text-green-400'} />
              <div>
                <p className="font-bold capitalize">{buoyancyMeter}</p>
                <div className="flex gap-1.5 mt-1">
                  <div className={`w-2 h-2 rounded-full ${buoyancyMeter === 'floating' ? 'bg-blue-400' : 'bg-gray-600'}`} />
                  <div className={`w-2 h-2 rounded-full ${buoyancyMeter === 'neutral' ? 'bg-green-400' : 'bg-gray-600'}`} />
                  <div className={`w-2 h-2 rounded-full ${buoyancyMeter === 'sinking' ? 'bg-red-400' : 'bg-gray-600'}`} />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Task Complete */}
      <AnimatePresence>
        {showTaskComplete && (
          <motion.div initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-70">
            <div className="glass rounded-2xl p-10 max-w-lg mx-4 text-center">
              <Trophy size={64} className="text-yellow-300 mx-auto mb-4 animate-bounce" />
              <p className="text-2xl font-bold">{completionMessage}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Completion Screen */}
      <AnimatePresence>
        {gameState === 'completed' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80 p-4">
            <div className="glass rounded-2xl p-10 max-w-2xl w-full text-center">
              <Trophy size={64} className="text-yellow-400 mx-auto mb-4" />
              <h2 className="text-3xl font-bold mb-4">Training Complete!</h2>
              <p className="text-gray-300 mb-6">Congratulations! You've completed all NBL training modules.</p>
              <div className="glass rounded-xl p-6 mb-6">
                <h3 className="text-2xl font-bold text-yellow-400 mb-4">Final Score: {totalScore}</h3>
                <div className="grid grid-cols-2 gap-3">
                  {completedTasks.map(task => (
                    <div key={task} className="flex items-center gap-2 justify-center">
                      <CheckCircle size={16} className="text-green-400" />
                      <span className="capitalize">{task}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex gap-4">
                <button onClick={resetGame} className="flex-1 px-6 py-3 bg-blue-600 rounded-lg hover:bg-blue-700 transition-all font-semibold flex items-center justify-center gap-2">
                  <RotateCcw size={18} />Try Again
                </button>
                <button onClick={onBack} className="flex-1 px-6 py-3 bg-gray-600 rounded-lg hover:bg-gray-700 transition-all font-semibold flex items-center justify-center gap-2">
                  <ArrowLeft size={18} />Main Menu
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default NeutralBuoyancyGame
