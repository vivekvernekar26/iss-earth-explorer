import { useRef, useEffect } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Pool Arena Model
export const PoolArena = ({ gameMode }) => {
  const groupRef = useRef()
  
  // Load the pool model
  const { scene } = useGLTF('/models/pool_5.glb')
  const clonedScene = useRef()
  
  useEffect(() => {
    if (scene && !clonedScene.current) {
      console.log('🏊 Pool Arena Model Loaded!', scene)
      clonedScene.current = scene.clone()
      
      clonedScene.current.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true
          child.receiveShadow = true
          
          if (child.material) {
            child.material = child.material.clone()
            
            // Enhance pool materials for better visibility
            if (child.material.color) {
              child.material.color.multiplyScalar(1.2) // Brighter
            }
            
            // Water-like properties
            if (child.material.metalness !== undefined) {
              child.material.metalness = Math.max(child.material.metalness || 0, 0.3)
            }
            if (child.material.roughness !== undefined) {
              child.material.roughness = Math.min(child.material.roughness || 1, 0.5)
            }
            
            // Ensure materials are visible
            child.material.transparent = child.material.transparent || false
            child.material.opacity = child.material.opacity || 1
            child.material.side = THREE.DoubleSide
          }
        }
      })
      
      console.log('🏊 Pool Arena Enhanced and Ready!')
    }
  }, [scene])
  
  return (
    <group ref={groupRef} position={[0, 0, 0]} rotation={[0, 0, 0]}>
      {clonedScene.current && (
        <primitive 
          object={clonedScene.current} 
          scale={1}
        />
      )}
    </group>
  )
}

// Preload the pool model
useGLTF.preload('/models/pool_5.glb')

// Enhanced Astronaut with EVA Suit
export const EnhancedAstronaut = ({ position, rotation, isNeutral, velocity, gameMode, taskProgress }) => {
  const groupRef = useRef()
  
  // Try to load NASA EVA suit, fallback to existing model
  let scene
  try {
    const model = useGLTF('/models/nbl/astronaut/eva_suit.glb', true)
    scene = model.scene
  } catch (error) {
    const model = useGLTF('/models/iss/meetme.glb')
    scene = model.scene
  }
  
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
            child.material.metalness = Math.min(child.material.metalness || 0, 0.3)
            child.material.roughness = Math.max(child.material.roughness || 0.5, 0.4)
            if (child.material.color) {
              child.material.color.multiplyScalar(1.3)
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
        groupRef.current.position.y = position[1] + Math.sin(t * 2) * 0.05
      }
    }
  })
  
  return (
    <group ref={groupRef} position={position} rotation={[0, rotation, 0]}>
      {clonedScene.current && <primitive object={clonedScene.current} scale={0.8} />}
      
      {/* Enhanced rim lighting */}
      <pointLight position={[2, 1, 2]} intensity={1} color="#ffffff" distance={6} />
      <pointLight position={[-2, 1, 2]} intensity={1} color="#88ccff" distance={6} />
      <pointLight position={[0, -1, 2]} intensity={0.6} color="#ffffff" distance={5} />
      
      {/* Neutral buoyancy indicator */}
      {isNeutral && gameMode === 'buoyancy' && (
        <>
          <pointLight position={[0, 1, 0]} intensity={3} color="#00ff88" distance={6} />
          <mesh position={[0, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.2, 1.5, 32]} />
            <meshBasicMaterial color="#00ff88" transparent opacity={0.8} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.8, 1, 32]} />
            <meshBasicMaterial color="#00ff88" transparent opacity={0.5} side={THREE.DoubleSide} />
          </mesh>
        </>
      )}
      
      {/* Task progress ring */}
      {taskProgress > 0 && taskProgress < 100 && (
        <>
          <mesh position={[0, 2.2, 0]}>
            <ringGeometry args={[0.5, 0.6, 32, 1, 0, (taskProgress / 100) * Math.PI * 2]} />
            <meshBasicMaterial color="#ffcc00" side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 2.2, 0]}>
            <ringGeometry args={[0.4, 0.5, 32]} />
            <meshBasicMaterial color="#ffcc00" transparent opacity={0.2} side={THREE.DoubleSide} />
          </mesh>
        </>
      )}
    </group>
  )
}

// Pistol Grip Tool
export const PistolGripTool = ({ position, rotation, active }) => {
  const groupRef = useRef()
  
  let scene
  try {
    const model = useGLTF('/models/nbl/tools/pistol_grip_tool.glb', true)
    scene = model.scene
  } catch (error) {
    // Fallback to simple geometry
    return (
      <group ref={groupRef} position={position} rotation={rotation}>
        <mesh castShadow>
          <boxGeometry args={[0.3, 0.5, 0.15]} />
          <meshStandardMaterial color="#666" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, -0.3, 0]} castShadow>
          <boxGeometry args={[0.15, 0.2, 0.15]} />
          <meshStandardMaterial color="#444" metalness={0.6} roughness={0.3} />
        </mesh>
        {active && <pointLight position={[0, 0.3, 0]} intensity={1.5} color="#00ff00" distance={3} />}
      </group>
    )
  }
  
  useEffect(() => {
    if (scene && groupRef.current) {
      scene.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true
          child.receiveShadow = true
        }
      })
    }
  }, [scene])
  
  return (
    <group ref={groupRef} position={position} rotation={rotation}>
      {scene && <primitive object={scene} scale={0.5} />}
      {active && <pointLight position={[0, 0.3, 0]} intensity={1.5} color="#00ff00" distance={3} />}
    </group>
  )
}

// ISS Training Module
export const ISSTrainingModule = ({ position, moduleType = 'destiny' }) => {
  const groupRef = useRef()
  
  let scene
  try {
    const model = useGLTF('/models/nbl/environment/iss_module.glb', true)
    scene = model.scene
  } catch (error) {
    // Fallback to simple geometry
    return (
      <group ref={groupRef} position={position}>
        {/* Main module body */}
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[2, 2, 8, 16]} />
          <meshStandardMaterial color="#cccccc" metalness={0.7} roughness={0.3} />
        </mesh>
        
        {/* End caps */}
        <mesh position={[0, 4, 0]} castShadow>
          <cylinderGeometry args={[1.8, 2, 0.5, 16]} />
          <meshStandardMaterial color="#999999" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, -4, 0]} castShadow>
          <cylinderGeometry args={[1.8, 2, 0.5, 16]} />
          <meshStandardMaterial color="#999999" metalness={0.8} roughness={0.2} />
        </mesh>
        
        {/* Handrails */}
        {[0, 90, 180, 270].map((angle, i) => {
          const rad = (angle * Math.PI) / 180
          return (
            <mesh 
              key={i} 
              position={[Math.cos(rad) * 2.2, 0, Math.sin(rad) * 2.2]}
              rotation={[0, rad, 0]}
              castShadow
            >
              <cylinderGeometry args={[0.05, 0.05, 7, 8]} />
              <meshStandardMaterial color="#ffcc00" metalness={0.9} roughness={0.1} />
            </mesh>
          )
        })}
        
        {/* Windows */}
        {[-2, 0, 2].map((y, i) => (
          <mesh key={i} position={[2.1, y, 0]} rotation={[0, Math.PI / 2, 0]}>
            <circleGeometry args={[0.4, 16]} />
            <meshStandardMaterial 
              color="#88ccff" 
              transparent 
              opacity={0.3} 
              metalness={0.9} 
              roughness={0.1} 
            />
          </mesh>
        ))}
        
        {/* Module lights */}
        <pointLight position={[0, 3, 0]} intensity={0.8} color="#ffffff" distance={10} />
        <pointLight position={[0, -3, 0]} intensity={0.8} color="#ffffff" distance={10} />
      </group>
    )
  }
  
  useEffect(() => {
    if (scene && groupRef.current) {
      scene.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true
          child.receiveShadow = true
        }
      })
    }
  }, [scene])
  
  return (
    <group ref={groupRef} position={position}>
      {scene && <primitive object={scene} scale={1.5} />}
    </group>
  )
}

// Handrail System
export const HandrailSystem = ({ points, checkpoints }) => {
  return (
    <group>
      {/* Main handrail */}
      {points.map((point, i) => {
        if (i === points.length - 1) return null
        const nextPoint = points[i + 1]
        const midPoint = [
          (point[0] + nextPoint[0]) / 2,
          (point[1] + nextPoint[1]) / 2,
          (point[2] + nextPoint[2]) / 2
        ]
        const distance = Math.sqrt(
          Math.pow(nextPoint[0] - point[0], 2) +
          Math.pow(nextPoint[1] - point[1], 2) +
          Math.pow(nextPoint[2] - point[2], 2)
        )
        
        return (
          <mesh key={i} position={midPoint} castShadow>
            <cylinderGeometry args={[0.08, 0.08, distance, 12]} />
            <meshStandardMaterial color="#ffcc00" metalness={0.9} roughness={0.1} />
          </mesh>
        )
      })}
      
      {/* Checkpoints */}
      {checkpoints.map((cp, i) => (
        <group key={i} position={cp.position}>
          <mesh castShadow>
            <sphereGeometry args={[0.15, 16, 16]} />
            <meshStandardMaterial 
              color={cp.reached ? "#00ff00" : "#ff6600"} 
              emissive={cp.reached ? "#00ff00" : "#ff6600"}
              emissiveIntensity={0.8}
              metalness={0.5}
              roughness={0.3}
            />
          </mesh>
          {!cp.reached && (
            <pointLight position={[0, 0, 0]} intensity={1.5} color="#ff6600" distance={3} />
          )}
        </group>
      ))}
    </group>
  )
}

// Repair Panel with Wires
export const RepairPanel = ({ position, wires }) => {
  return (
    <group position={position}>
      {/* Panel base */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[5, 4, 0.4]} />
        <meshStandardMaterial color="#333333" metalness={0.6} roughness={0.4} />
      </mesh>
      
      {/* Panel frame */}
      <mesh position={[0, 0, 0.25]}>
        <boxGeometry args={[5.2, 4.2, 0.1]} />
        <meshStandardMaterial color="#666666" metalness={0.8} roughness={0.2} />
      </mesh>
      
      {/* Wires */}
      {wires.map((wire, i) => (
        <group key={wire.id} position={[-2 + i * 1.2, 0, 0.3]}>
          {/* Top connector */}
          <mesh position={[0, 1.2, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.12, 0.3, 12]} />
            <meshStandardMaterial 
              color={wire.color} 
              emissive={wire.color} 
              emissiveIntensity={wire.connected ? 1 : 0.3}
              metalness={0.7}
              roughness={0.2}
            />
          </mesh>
          
          {/* Bottom connector */}
          <mesh position={[0, -1.2, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.12, 0.3, 12]} />
            <meshStandardMaterial 
              color={wire.color} 
              emissive={wire.color} 
              emissiveIntensity={wire.connected ? 1 : 0.2}
              metalness={0.7}
              roughness={0.2}
            />
          </mesh>
          
          {/* Wire connection */}
          {wire.connected && (
            <>
              <mesh position={[0, 0, 0]}>
                <cylinderGeometry args={[0.04, 0.04, 2.4, 8]} />
                <meshStandardMaterial 
                  color={wire.color} 
                  emissive={wire.color} 
                  emissiveIntensity={0.8}
                />
              </mesh>
              <pointLight position={[0, 0, 0]} intensity={0.8} color={wire.color} distance={2} />
            </>
          )}
        </group>
      ))}
      
      {/* Panel lights */}
      <pointLight position={[0, 0, 1]} intensity={1} color="#ffffff" distance={5} />
    </group>
  )
}

// Lunar Sample Rocks
export const LunarSamples = ({ samples }) => {
  return (
    <group>
      {samples.map((sample, i) => (
        <group key={sample.id} position={sample.position}>
          {!sample.collected && (
            <>
              <mesh castShadow>
                <dodecahedronGeometry args={[0.3, 0]} />
                <meshStandardMaterial 
                  color="#888888" 
                  roughness={0.9}
                  metalness={0.1}
                />
              </mesh>
              <mesh position={[0, 0.5, 0]}>
                <ringGeometry args={[0.4, 0.5, 32]} />
                <meshBasicMaterial color="#ffcc00" transparent opacity={0.6} side={THREE.DoubleSide} />
              </mesh>
              <pointLight position={[0, 0.5, 0]} intensity={1} color="#ffcc00" distance={2} />
            </>
          )}
        </group>
      ))}
    </group>
  )
}

// Hatch Entry System
export const HatchEntry = ({ position, hatchPosition, isOpen }) => {
  const hatchY = (hatchPosition - 50) / 25
  
  return (
    <group position={position}>
      {/* Main module wall */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1, 6, 5]} />
        <meshStandardMaterial color="#444444" metalness={0.8} roughness={0.2} />
      </mesh>
      
      {/* Hatch door */}
      <group position={[0, hatchY, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.6, 3, 3]} />
          <meshStandardMaterial 
            color={isOpen ? "#00ff00" : "#666666"} 
            metalness={0.7} 
            roughness={0.3}
            emissive={isOpen ? "#00ff00" : "#000000"}
            emissiveIntensity={isOpen ? 0.3 : 0}
          />
        </mesh>
        
        {/* Hatch window */}
        <mesh position={[0.35, 0, 0]}>
          <circleGeometry args={[0.8, 16]} />
          <meshStandardMaterial 
            color="#000000" 
            transparent 
            opacity={0.5}
            metalness={0.9}
            roughness={0.1}
          />
        </mesh>
        
        {/* Indicator lights */}
        {[-1, 1].map((x, i) => (
          <mesh key={i} position={[0.35, 1.8, x * 1.2]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 0.2, 12]} rotation={[0, 0, Math.PI / 2]} />
            <meshStandardMaterial 
              color={isOpen ? "#00ff00" : "#ff0000"} 
              emissive={isOpen ? "#00ff00" : "#ff0000"}
              emissiveIntensity={1}
            />
          </mesh>
        ))}
        
        <pointLight position={[1, 0, 0]} intensity={isOpen ? 2 : 0.5} color={isOpen ? "#00ff00" : "#ff0000"} distance={4} />
      </group>
    </group>
  )
}
