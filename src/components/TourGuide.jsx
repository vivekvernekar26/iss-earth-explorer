import { useRef, useEffect, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF, useAnimations } from '@react-three/drei'
import * as THREE from 'three'

// Tour Guide Character Component with Custom Model
const TourGuide = ({ position = [0, 0, 0], visible = true, isSpeaking = false, isListening = false, onClick }) => {
  const groupRef = useRef()
  const modelRef = useRef()
  const [modelLoaded, setModelLoaded] = useState(false)
  
  // Load the custom astronaut model
  const { scene, animations } = useGLTF('/models/iss/meetme.glb')
  const { actions, mixer } = useAnimations(animations, modelRef)

  // Handle animations based on state
  useEffect(() => {
    if (!actions || Object.keys(actions).length === 0) return

    // Get available animations
    const animationNames = Object.keys(actions)
    
    if (isSpeaking || isListening) {
      // Play talking/active animation
      const talkingAnim = actions[animationNames.find(name => 
        name.toLowerCase().includes('talk') || 
        name.toLowerCase().includes('speak') ||
        name.toLowerCase().includes('wave')
      )] || actions[animationNames[0]]
      
      if (talkingAnim) {
        talkingAnim.reset().fadeIn(0.3).play()
        talkingAnim.setLoop(THREE.LoopRepeat)
      }
    } else {
      // Play idle animation
      const idleAnim = actions[animationNames.find(name => 
        name.toLowerCase().includes('idle') ||
        name.toLowerCase().includes('stand')
      )] || actions[animationNames[0]]
      
      if (idleAnim) {
        idleAnim.reset().fadeIn(0.3).play()
        idleAnim.setLoop(THREE.LoopRepeat)
      }
    }

    return () => {
      // Cleanup animations
      Object.values(actions).forEach(action => action.fadeOut(0.3))
    }
  }, [actions, isSpeaking, isListening])

  // Turn to side profile (90 degrees)
  useEffect(() => {
    if (modelRef.current) {
      // Turn 90 degrees to show side profile0
      modelRef.current.rotation.y = Math.PI / 0.00001
    }
  }, [visible])

  useEffect(() => {
    if (scene) {
      setModelLoaded(true)
      // Ensure model is properly lit
      scene.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true
          child.receiveShadow = true
        }
      })
    }
  }, [scene])

  if (!visible) return null

  return (
    <group ref={groupRef} position={position}>
      {/* Astronaut Model - Static, looking aside, clickable */}
      <group 
        ref={modelRef} 
        scale={1.5} 
        rotation={[0, Math.PI / 6, 0]}
        onClick={(e) => {
          e.stopPropagation()
          if (onClick) onClick()
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={(e) => {
          e.stopPropagation()
          document.body.style.cursor = 'default'
        }}
      >
        <primitive object={scene.clone()} />
      </group>
      
      {/* Chat bubble icon above model */}
      <mesh position={[0, 2.5, 0]} onClick={(e) => {
        e.stopPropagation()
        if (onClick) onClick()
      }}>
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.9} />
      </mesh>
      <mesh position={[0, 2.5, 0.1]}>
        <planeGeometry args={[0.3, 0.3]} />
        <meshBasicMaterial color="#4a5568" transparent opacity={0} />
      </mesh>
      
      {/* Glow effect - brighter when speaking */}
      <pointLight 
        position={[0, 1.5, 0]} 
        intensity={isSpeaking ? 1.5 : 1} 
        color={isSpeaking ? "#00ff88" : "#00aaff"} 
        distance={5} 
      />
      <pointLight 
        position={[0, 0.5, 0]} 
        intensity={0.5} 
        color="#ffffff" 
        distance={3} 
      />
      
      {/* Circular platform under guide */}
      <mesh position={[0, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.6, 0.8, 32]} />
        <meshBasicMaterial 
          color={isSpeaking ? "#00ff88" : isListening ? "#ff6b35" : "#00aaff"} 
          transparent 
          opacity={0.5} 
          side={THREE.DoubleSide} 
        />
      </mesh>
      
      {/* Pulsing inner circle - animated when speaking */}
      <mesh position={[0, -0.49, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.6, 32]} />
        <meshBasicMaterial 
          color={isSpeaking ? "#00ff88" : isListening ? "#ff6b35" : "#0066ff"} 
          transparent 
          opacity={isSpeaking || isListening ? 0.4 : 0.2} 
          side={THREE.DoubleSide} 
        />
      </mesh>
      
      {/* Speaking indicator - sound waves */}
      {isSpeaking && (
        <>
          <mesh position={[0, 1.8, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.3, 0.35, 32]} />
            <meshBasicMaterial color="#00ff88" transparent opacity={0.6} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 1.9, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.4, 0.45, 32]} />
            <meshBasicMaterial color="#00ff88" transparent opacity={0.4} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 2.0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.5, 0.55, 32]} />
            <meshBasicMaterial color="#00ff88" transparent opacity={0.2} side={THREE.DoubleSide} />
          </mesh>
        </>
      )}
      
      {/* Listening indicator */}
      {isListening && (
        <mesh position={[0, 1.8, 0]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshBasicMaterial color="#ff6b35" transparent opacity={0.8} />
        </mesh>
      )}
      
      {/* Spotlight from above */}
      <spotLight
        position={[0, 4, 0]}
        angle={0.4}
        penumbra={0.5}
        intensity={isSpeaking ? 0.8 : 0.5}
        color={isSpeaking ? "#00ff88" : "#00aaff"}
        target-position={[0, 0, 0]}
      />
    </group>
  )
}

// Preload the model
useGLTF.preload('/models/iss/meetme.glb')

export default TourGuide
