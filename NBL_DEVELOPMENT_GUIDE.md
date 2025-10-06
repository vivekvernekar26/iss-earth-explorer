# 🛠️ NBL Game Development Guide

## Step-by-Step Implementation Guide

This guide explains how to build an interactive Neutral Buoyancy Laboratory simulation game from scratch.

---

## 🎯 Phase 1: Project Setup & Architecture

### **1.1 Technology Selection**

#### **Option A: Three.js + React (Recommended for Web)**
**Pros:**
- Cross-platform (web-based)
- No installation required
- Easy deployment
- Great for educational content
- React Three Fiber provides React integration
- Excellent performance for this use case

**Cons:**
- Limited to web browsers
- Less powerful than game engines for complex physics

**Best For:** Educational web applications, accessible experiences

#### **Option B: Unity**
**Pros:**
- Powerful physics engine
- Asset store with ready-made models
- Cross-platform (desktop, mobile, VR)
- Visual editor
- Large community

**Cons:**
- Larger file sizes
- Requires installation
- Steeper learning curve
- WebGL builds can be large

**Best For:** Standalone applications, VR experiences, complex simulations

#### **Option C: Unreal Engine**
**Pros:**
- Photorealistic graphics
- Advanced physics (PhysX)
- Blueprint visual scripting
- VR-ready
- Free for educational use

**Cons:**
- Very large file sizes
- High system requirements
- Overkill for simple simulations
- Longer development time

**Best For:** High-fidelity simulations, VR experiences, professional training

#### **Our Choice: React Three Fiber + Three.js**
- Perfect balance for web-based educational game
- Fast development
- Easy deployment
- Good performance
- Accessible to all users

---

## 🎨 Phase 2: 3D Model Setup

### **2.1 Astronaut Model**

#### **Option 1: Use NASA 3D Models (Recommended)**
```javascript
// NASA provides free 3D models
Sources:
- https://nasa3d.arc.nasa.gov/
- Search for "astronaut" or "EMU suit"
- Download in GLTF (.glb) format

Models Available:
- Astronaut in EMU suit
- ISS modules
- Space equipment
- Spacecraft
```

#### **Option 2: Create Custom Model**
```javascript
Tools:
- Blender (free, open-source)
- Maya (professional)
- 3ds Max (professional)

Steps:
1. Model basic astronaut shape
2. Add suit details (helmet, backpack, gloves)
3. Create skeleton for animation
4. Rig the model
5. Export as GLTF/GLB
```

#### **Option 3: Purchase from Asset Stores**
```javascript
Sources:
- Sketchfab
- TurboSquid
- Unity Asset Store
- Unreal Marketplace

Price Range: $10-$100
Quality: Professional, rigged, animated
```

### **2.2 Loading Models in React Three Fiber**

```javascript
import { useGLTF } from '@react-three/drei'

const AstronautModel = ({ position }) => {
  const { scene } = useGLTF('/models/astronaut.glb')
  
  // Clone to avoid issues with multiple instances
  const clonedScene = scene.clone()
  
  // Configure materials
  clonedScene.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true
      child.receiveShadow = true
    }
  })
  
  return (
    <primitive 
      object={clonedScene} 
      position={position}
      scale={0.6}
    />
  )
}

// Preload for better performance
useGLTF.preload('/models/astronaut.glb')
```

---

## ⚙️ Phase 3: Buoyancy Physics Logic

### **3.1 Physics Constants**

```javascript
const PHYSICS = {
  // Masses (kg)
  astronautMass: 80,        // Average human
  suitMass: 120,            // EMU suit
  minWeights: 0,
  maxWeights: 200,
  
  // Fluid properties
  waterDensity: 1000,       // kg/m³
  astronautVolume: 0.25,    // m³ (approximate)
  
  // Forces
  gravity: 9.81,            // m/s²
  dragCoefficient: 0.5,     // Dimensionless
  
  // Simulation
  timeStep: 0.1,            // seconds
  updateRate: 100,          // ms (10 updates/second)
}
```

### **3.2 Buoyancy Calculation**

```javascript
const calculateBuoyancy = (weights) => {
  // Total mass in water
  const totalMass = PHYSICS.astronautMass + 
                    PHYSICS.suitMass + 
                    weights
  
  // Buoyancy force (upward)
  const buoyancyForce = PHYSICS.waterDensity * 
                        PHYSICS.astronautVolume * 
                        PHYSICS.gravity
  
  // Weight force (downward)
  const weightForce = totalMass * PHYSICS.gravity
  
  // Net force (positive = upward, negative = downward)
  const netForce = buoyancyForce - weightForce
  
  return {
    buoyancyForce,
    weightForce,
    netForce,
    isNeutral: Math.abs(netForce) < 50 // Tolerance
  }
}
```

### **3.3 Velocity & Position Update**

```javascript
const updatePhysics = (currentState) => {
  const { weights, velocity, position } = currentState
  
  // Calculate forces
  const { netForce } = calculateBuoyancy(weights)
  
  // Drag force (opposes motion)
  const dragForce = -PHYSICS.dragCoefficient * 
                    velocity * 
                    Math.abs(velocity)
  
  // Total force
  const totalForce = netForce + dragForce
  
  // Calculate acceleration (F = ma)
  const totalMass = PHYSICS.astronautMass + 
                    PHYSICS.suitMass + 
                    weights
  const acceleration = totalForce / totalMass
  
  // Update velocity (v = v0 + at)
  const newVelocity = velocity + 
                      acceleration * 
                      PHYSICS.timeStep
  
  // Update position (s = s0 + vt)
  const newPosition = position + 
                      newVelocity * 
                      PHYSICS.timeStep * 10 // Scale factor
  
  // Apply boundaries
  const boundedPosition = Math.max(
    50,  // Top boundary
    Math.min(450, newPosition) // Bottom boundary
  )
  
  return {
    velocity: newVelocity,
    position: boundedPosition,
    acceleration
  }
}
```

### **3.4 Neutral Buoyancy Detection**

```javascript
const checkNeutralBuoyancy = (position, targetPosition) => {
  const tolerance = 20 // units
  const distance = Math.abs(position - targetPosition)
  
  return {
    isNeutral: distance < tolerance,
    distance,
    percentage: Math.max(0, 100 - (distance / tolerance * 100))
  }
}
```

---

## 🎮 Phase 4: User Controls

### **4.1 Keyboard Input System**

```javascript
const useKeyboardControls = () => {
  const keysPressed = useRef({})
  
  useEffect(() => {
    const handleKeyDown = (e) => {
      keysPressed.current[e.key] = true
      
      // Prevent default for game keys
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault()
      }
    }
    
    const handleKeyUp = (e) => {
      keysPressed.current[e.key] = false
    }
    
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])
  
  return keysPressed
}
```

### **4.2 Weight Adjustment Controls**

```javascript
const WeightControls = ({ weights, onAdjust }) => {
  return (
    <div className="controls">
      <button 
        onClick={() => onAdjust(-5)}
        disabled={weights <= 0}
      >
        <Minus /> Remove Weight (-5kg)
      </button>
      
      <div className="weight-display">
        <Gauge />
        <span>{weights} kg</span>
      </div>
      
      <button 
        onClick={() => onAdjust(5)}
        disabled={weights >= 200}
      >
        <Plus /> Add Weight (+5kg)
      </button>
    </div>
  )
}
```

### **4.3 Movement Controls (Training Missions)**

```javascript
const handleMovement = (keysPressed, gameMode) => {
  let moveX = 0
  let moveY = 0
  
  // Horizontal movement
  if (keysPressed.current['ArrowRight'] || keysPressed.current['d']) {
    moveX = 3
  }
  if (keysPressed.current['ArrowLeft'] || keysPressed.current['a']) {
    moveX = -3
  }
  
  // Vertical movement (hatch mode)
  if (gameMode === 'hatch') {
    if (keysPressed.current['ArrowUp']) {
      moveY = -5
    }
    if (keysPressed.current['ArrowDown']) {
      moveY = 5
    }
  }
  
  return { moveX, moveY }
}
```

---

## 🏆 Phase 5: Scoring System

### **5.1 Score Calculation**

```javascript
const calculateScore = (taskType, timeElapsed, errors) => {
  // Base scores by task type
  const baseScores = {
    buoyancy: 100,
    hatch: 100,
    repair: 100,
    handrail: 100,
    lunar: 200 // Bonus mission
  }
  
  // Time bonus (faster = more points)
  const timeBonus = Math.max(0, 100 - Math.floor(timeElapsed))
  
  // Error penalties
  const errorPenalties = {
    hatchCollision: 5,
    handrailDrift: 3,
    repairMistake: 2
  }
  
  const totalPenalty = errors.reduce((sum, error) => {
    return sum + (errorPenalties[error.type] || 0)
  }, 0)
  
  // Final score
  const finalScore = Math.max(
    50, // Minimum score
    baseScores[taskType] + timeBonus - totalPenalty
  )
  
  return {
    baseScore: baseScores[taskType],
    timeBonus,
    penalty: totalPenalty,
    finalScore
  }
}
```

### **5.2 Performance Tracking**

```javascript
const trackPerformance = (taskData) => {
  return {
    // Efficiency metrics
    timeEfficiency: (taskData.optimalTime / taskData.actualTime) * 100,
    accuracyRate: ((taskData.totalActions - taskData.errors) / taskData.totalActions) * 100,
    
    // Skill ratings
    buoyancyControl: calculateBuoyancySkill(taskData),
    precisionRating: calculatePrecision(taskData),
    speedRating: calculateSpeed(taskData),
    
    // Overall grade
    overallGrade: calculateGrade(taskData)
  }
}

const calculateGrade = (taskData) => {
  const score = taskData.finalScore
  if (score >= 180) return 'S' // Perfect
  if (score >= 150) return 'A' // Excellent
  if (score >= 120) return 'B' // Good
  if (score >= 90) return 'C'  // Average
  return 'D' // Needs improvement
}
```

---

## 🌊 Phase 6: Environment Rendering

### **6.1 Underwater Scene Setup**

```javascript
const UnderwaterEnvironment = () => {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.6} />
      <directionalLight 
        position={[10, 15, 5]} 
        intensity={1.2}
        color="#4da6ff"
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <pointLight 
        position={[0, 8, 0]} 
        intensity={0.8} 
        color="#00ccff" 
      />
      
      {/* Fog for depth effect */}
      <fog attach="fog" args={['#088395', 8, 35]} />
      
      {/* Pool floor */}
      <mesh 
        position={[0, -10, 0]} 
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial 
          color="#05445e" 
          roughness={0.9} 
          metalness={0.1} 
        />
      </mesh>
      
      {/* Pool walls */}
      <mesh position={[0, 0, -15]} receiveShadow>
        <planeGeometry args={[40, 25]} />
        <meshStandardMaterial 
          color="#0a4d68" 
          side={THREE.DoubleSide} 
        />
      </mesh>
    </>
  )
}
```

### **6.2 Particle System (Bubbles)**

```javascript
const BubbleParticles = () => {
  const particlesRef = useRef()
  const particleCount = 150
  
  // Generate random positions
  const positions = useMemo(() => {
    const arr = new Float32Array(particleCount * 3)
    for (let i = 0; i < particleCount * 3; i += 3) {
      arr[i] = (Math.random() - 0.5) * 30     // x
      arr[i + 1] = (Math.random() - 0.5) * 20 // y
      arr[i + 2] = (Math.random() - 0.5) * 30 // z
    }
    return arr
  }, [])
  
  // Animate bubbles rising
  useFrame(() => {
    if (particlesRef.current) {
      const positions = particlesRef.current.geometry.attributes.position.array
      
      for (let i = 1; i < positions.length; i += 3) {
        positions[i] += 0.01 // Rise speed
        
        // Reset when reaching top
        if (positions[i] > 10) {
          positions[i] = -10
        }
      }
      
      particlesRef.current.geometry.attributes.position.needsUpdate = true
    }
  })
  
  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial 
        size={0.15} 
        color="#ffffff" 
        transparent 
        opacity={0.7}
        sizeAttenuation 
      />
    </points>
  )
}
```

### **6.3 Lunar Surface Environment**

```javascript
const LunarEnvironment = () => {
  return (
    <>
      {/* Darker lighting for space */}
      <ambientLight intensity={0.4} />
      <directionalLight 
        position={[10, 15, 5]} 
        intensity={0.8}
        color="#ffffff"
      />
      
      {/* Lunar surface */}
      <mesh 
        position={[0, -10, 0]} 
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[40, 40, 20, 20]} />
        <meshStandardMaterial 
          color="#4a4a5a" 
          roughness={1} 
          metalness={0} 
        />
      </mesh>
      
      {/* Craters */}
      {Array.from({ length: 5 }).map((_, i) => (
        <mesh 
          key={i}
          position={[-10 + i * 5, -9.8, -5]} 
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <circleGeometry args={[1, 32]} />
          <meshStandardMaterial color="#3a3a4a" />
        </mesh>
      ))}
      
      {/* Earth in sky */}
      <mesh position={[8, 8, -15]}>
        <sphereGeometry args={[2, 32, 32]} />
        <meshStandardMaterial 
          color="#4da6ff" 
          emissive="#0066ff" 
          emissiveIntensity={0.5} 
        />
      </mesh>
      
      {/* Stars */}
      <Stars 
        radius={100} 
        depth={50} 
        count={5000} 
        factor={4} 
        saturation={0} 
      />
    </>
  )
}
```

---

## 🎯 Phase 7: Training Missions Implementation

### **7.1 Hatch Entry Mission**

```javascript
const HatchEntryMission = ({ astronautPos, onComplete }) => {
  const [hatchPosition, setHatchPosition] = useState(50)
  const [collisions, setCollisions] = useState(0)
  const [progress, setProgress] = useState(0)
  
  // Hatch structure
  const hatchY = (hatchPosition - 50) / 25
  
  // Check collision
  useFrame(() => {
    const hatchCenterY = 0
    const hatchOpeningY = hatchCenterY + hatchY
    const astronautY = astronautPos[1]
    
    // Near hatch
    if (Math.abs(astronautPos[0] - 6) < 1) {
      // Aligned with opening
      if (Math.abs(astronautY - hatchOpeningY) < 0.7) {
        setProgress(prev => {
          const newProgress = Math.min(100, prev + 2)
          if (newProgress >= 100) onComplete()
          return newProgress
        })
      }
      // Collision
      else if (Math.abs(astronautY) < 2) {
        if (Math.random() > 0.95) {
          setCollisions(prev => prev + 1)
        }
      }
    }
  })
  
  return (
    <group position={[6, hatchY, 0]}>
      {/* Hatch frame */}
      <mesh>
        <boxGeometry args={[0.5, 4, 3]} />
        <meshStandardMaterial 
          color="#555555" 
          metalness={0.8} 
          roughness={0.2} 
        />
      </mesh>
      
      {/* Opening */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.3, 2, 2]} />
        <meshStandardMaterial color="#000000" />
      </mesh>
      
      {/* Light indicator */}
      <pointLight 
        position={[0, 0, 1]} 
        intensity={0.5} 
        color="#ffcc00" 
      />
    </group>
  )
}
```

### **7.2 Equipment Repair Mission**

```javascript
const RepairMission = ({ onComplete }) => {
  const [wires, setWires] = useState([
    { id: 0, color: '#ff4444', connected: false },
    { id: 1, color: '#44ff44', connected: false },
    { id: 2, color: '#4444ff', connected: false },
    { id: 3, color: '#ffff44', connected: false },
  ])
  const [selectedWire, setSelectedWire] = useState(null)
  
  // Handle wire connection
  const connectWire = (wireId) => {
    if (selectedWire === null) {
      setSelectedWire(wireId)
    } else if (selectedWire === wireId) {
      setWires(prev => {
        const newWires = [...prev]
        newWires[wireId].connected = true
        return newWires
      })
      setSelectedWire(null)
      
      // Check completion
      if (wires.filter(w => w.connected).length >= 3) {
        setTimeout(onComplete, 500)
      }
    }
  }
  
  return (
    <group position={[5, 0, -5]}>
      {/* Repair panel */}
      <mesh>
        <boxGeometry args={[3, 2, 0.2]} />
        <meshStandardMaterial 
          color="#444444" 
          metalness={0.6} 
          roughness={0.4} 
        />
      </mesh>
      
      {/* Wires */}
      {wires.map((wire, i) => (
        <group key={wire.id} position={[-1 + i * 0.7, 0, 0.2]}>
          {/* Source connector */}
          <mesh position={[0, 0.5, 0]}>
            <sphereGeometry args={[0.1, 16, 16]} />
            <meshStandardMaterial 
              color={wire.color}
              emissive={wire.color}
              emissiveIntensity={wire.connected ? 0.5 : 0.2}
            />
          </mesh>
          
          {/* Target connector */}
          <mesh position={[0, -0.5, 0]}>
            <sphereGeometry args={[0.1, 16, 16]} />
            <meshStandardMaterial 
              color={wire.color}
              emissive={wire.color}
              emissiveIntensity={wire.connected ? 0.5 : 0.1}
            />
          </mesh>
          
          {/* Connection line */}
          {wire.connected && (
            <mesh position={[0, 0, 0.1]}>
              <cylinderGeometry args={[0.02, 0.02, 1, 8]} />
              <meshStandardMaterial 
                color={wire.color}
                emissive={wire.color}
                emissiveIntensity={0.5}
              />
            </mesh>
          )}
        </group>
      ))}
    </group>
  )
}
```

---

## 🎵 Phase 8: Sound & Audio (Optional)

### **8.1 Audio Setup**

```javascript
import { Audio, AudioListener, AudioLoader } from 'three'

const useGameAudio = () => {
  const [sounds, setSounds] = useState({})
  const listenerRef = useRef()
  
  useEffect(() => {
    // Create audio listener
    const listener = new AudioListener()
    listenerRef.current = listener
    
    // Load sounds
    const audioLoader = new AudioLoader()
    const soundFiles = {
      underwater: '/sounds/underwater-ambient.mp3',
      bubbles: '/sounds/bubbles.mp3',
      collision: '/sounds/collision.mp3',
      success: '/sounds/success.mp3',
      wireConnect: '/sounds/beep.mp3',
    }
    
    Object.entries(soundFiles).forEach(([name, path]) => {
      audioLoader.load(path, (buffer) => {
        const sound = new Audio(listener)
        sound.setBuffer(buffer)
        setSounds(prev => ({ ...prev, [name]: sound }))
      })
    })
  }, [])
  
  const playSound = (soundName, loop = false, volume = 1) => {
    const sound = sounds[soundName]
    if (sound) {
      sound.setLoop(loop)
      sound.setVolume(volume)
      if (!sound.isPlaying) sound.play()
    }
  }
  
  return { playSound, listener: listenerRef.current }
}
```

---

## 📊 Phase 9: UI/UX Design

### **9.1 HUD (Heads-Up Display)**

```javascript
const GameHUD = ({ gameState, score, time, oxygen }) => {
  return (
    <div className="hud">
      {/* Top bar */}
      <div className="hud-top">
        <div className="score">
          <Trophy size={20} />
          <span>Score: {score}</span>
        </div>
        
        <div className="timer">
          <Clock size={20} />
          <span>{time.toFixed(1)}s</span>
        </div>
        
        <div className="oxygen">
          <Droplets size={20} />
          <div className="oxygen-bar">
            <div 
              className="oxygen-fill"
              style={{ width: `${oxygen}%` }}
            />
          </div>
        </div>
      </div>
      
      {/* Mission objective */}
      <div className="objective">
        <Info size={16} />
        <span>{getMissionObjective(gameState)}</span>
      </div>
    </div>
  )
}
```

---

## 🚀 Phase 10: Deployment

### **10.1 Build Optimization**

```javascript
// vite.config.js
export default {
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'three': ['three'],
          'react-three': ['@react-three/fiber', '@react-three/drei'],
        }
      }
    },
    chunkSizeWarningLimit: 1000
  }
}
```

### **10.2 Performance Tips**

```javascript
// 1. Use instancing for repeated objects
<Instances>
  {bubbles.map((pos, i) => (
    <Instance key={i} position={pos} />
  ))}
</Instances>

// 2. Optimize textures
- Use compressed formats (KTX2, Basis)
- Reduce texture sizes
- Use mipmaps

// 3. Limit draw calls
- Merge geometries when possible
- Use LOD (Level of Detail)

// 4. Optimize physics
- Reduce update frequency for distant objects
- Use simpler collision shapes
```

---

## 📚 Complete Technology Stack Summary

### **Frontend:**
- React 18+
- React Three Fiber
- Three.js
- Framer Motion
- Tailwind CSS

### **3D Assets:**
- GLTF/GLB models
- NASA 3D Resources
- Custom Blender models

### **Physics:**
- Custom implementation
- Real buoyancy calculations
- Collision detection

### **Audio:**
- Three.js Audio API
- Web Audio API
- MP3/OGG sound files

### **Deployment:**
- Vite build tool
- Firebase Hosting
- Vercel/Netlify alternatives

---

## 🎓 Learning Resources

### **Three.js:**
- Official Docs: https://threejs.org/docs/
- Three.js Journey: https://threejs-journey.com/
- Bruno Simon's Course

### **React Three Fiber:**
- Official Docs: https://docs.pmnd.rs/react-three-fiber/
- Examples: https://docs.pmnd.rs/react-three-fiber/getting-started/examples

### **Physics:**
- Khan Academy Physics
- NASA Educational Resources
- Archimedes' Principle tutorials

### **Game Development:**
- Game Programming Patterns
- Unity Learn (concepts apply)
- Gamasutra articles

---

**This guide provides a complete roadmap for building an educational NBL simulation game!** 🚀🌊
