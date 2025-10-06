import React, { useRef, useState, Suspense } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF, Box, Cylinder, Html } from '@react-three/drei'
import { moduleHotspots } from '../utils/tourStops'
import { issModulesData } from '../utils/api'

// Component to try loading real ISS model
function LoadedISSModel({ onModuleClick, autoRotate }) {
  const groupRef = useRef()
  const [hoveredModule, setHoveredModule] = useState(null)
  
  // Load the glTF/GLB model
  const { scene } = useGLTF('/models/iss/ISS_stationary.glb')
  
  useFrame(() => {
    if (groupRef.current && autoRotate) {
      groupRef.current.rotation.y += 0.002
    }
  })

  return (
    <group ref={groupRef} dispose={null}>
      <primitive object={scene} scale={0.1} position={[0, 0, 0]} />
      
      {/* Add hotspots for interactive modules */}
      {moduleHotspots.map((hotspot) => (
        <group key={hotspot.id} position={hotspot.position}>
          <mesh
            onClick={() => {
              if (onModuleClick) {
                // Pass the hotspot with tourStopId for inside tour
                onModuleClick({
                  ...hotspot,
                  isHotspotClick: true, // Flag to indicate this is a bubble click
                })
              }
            }}
            onPointerOver={() => setHoveredModule(hotspot.id)}
            onPointerOut={() => setHoveredModule(null)}
          >
            <sphereGeometry args={[0.4, 16, 16]} />
            <meshBasicMaterial
              color={hotspot.color}
              transparent
              opacity={hoveredModule === hotspot.id ? 0.7 : 0.3}
            />
          </mesh>
          
          {hoveredModule === hotspot.id && (
            <Html distanceFactor={10}>
              <div className="bg-black bg-opacity-90 text-white px-3 py-2 rounded-lg text-sm whitespace-nowrap border-2 border-white border-opacity-30">
                <div className="font-bold">{hotspot.label}</div>
                <div className="text-xs text-gray-300 mt-0.5">Click to explore inside</div>
              </div>
            </Html>
          )}
        </group>
      ))}
    </group>
  )
}

// Main component with error boundary fallback
const RealISSModel = ({ onModuleClick, autoRotate = false }) => {
  const groupRef = useRef()
  
  return (
    <Suspense fallback={<GeometricISSModel onModuleClick={onModuleClick} groupRef={groupRef} autoRotate={autoRotate} />}>
      <ErrorBoundary fallback={<GeometricISSModel onModuleClick={onModuleClick} groupRef={groupRef} autoRotate={autoRotate} />}>
        <LoadedISSModel onModuleClick={onModuleClick} autoRotate={autoRotate} />
      </ErrorBoundary>
    </Suspense>
  )
}

// Error boundary component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    console.log('Real ISS model not found, using geometric fallback')
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback
    }
    return this.props.children
  }
}

// Fallback geometric ISS model (simplified)
const GeometricISSModel = ({ onModuleClick, groupRef, autoRotate }) => {
  const [hoveredModule, setHoveredModule] = useState(null)

  useFrame(() => {
    if (groupRef.current && autoRotate) {
      groupRef.current.rotation.y += 0.002
    }
  })

  const modules = [
    // Central truss
    { id: 'truss', position: [0, 0, 0], size: [20, 0.5, 0.5], color: '#888888', clickable: false },
    
    // Solar panels
    { id: 'solar1', position: [-8, 0, 0], size: [4, 0.1, 8], color: '#1a4d8f', clickable: false },
    { id: 'solar2', position: [8, 0, 0], size: [4, 0.1, 8], color: '#1a4d8f', clickable: false },
    
    // Destiny Lab (US)
    { id: 'destiny', position: [-2, 0, 0], size: [3, 1.5, 1.5], color: '#0B3D91', clickable: true, label: 'Destiny Lab' },
    
    // Harmony Node
    { id: 'harmony', position: [0, 0, 0], size: [2, 1.5, 1.5], color: '#1a5dc4', clickable: true, label: 'Harmony Node' },
    
    // Columbus Lab (ESA)
    { id: 'columbus', position: [0, 0, -2], size: [3, 1.2, 1.2], color: '#0066cc', clickable: true, label: 'Columbus Lab' },
    
    // Kibo Lab (JAXA)
    { id: 'kibo', position: [0, 0, 2], size: [4, 1.5, 1.5], color: '#0080ff', clickable: true, label: 'Kibo Lab' },
    
    // Tranquility Node (with Cupola)
    { id: 'tranquility', position: [2, 0, 0], size: [2, 1.5, 1.5], color: '#4d94ff', clickable: true, label: 'Tranquility' },
    
    // Cupola (observation module)
    { id: 'cupola', position: [2, -1.5, 0], size: [1, 1, 1], color: '#00ff88', clickable: true, label: 'Cupola' },
    
    // Quest Airlock
    { id: 'quest', position: [0, 1.5, 0], size: [1.5, 1, 1], color: '#ff6b35', clickable: true, label: 'Quest Airlock' },
  ]

  const handleModuleClick = (module) => {
    if (module.clickable && onModuleClick) {
      const dataKey = module.id === 'tranquility' ? 'tranquility' : module.id
      const apiData = issModulesData[dataKey]
      
      onModuleClick({
        id: module.id,
        name: module.label,
        ...apiData,
      })
    }
  }

  return (
    <group ref={groupRef}>
      {modules.map((module) => (
        <Box
          key={module.id}
          position={module.position}
          args={module.size}
          onClick={() => handleModuleClick(module)}
          onPointerOver={() => module.clickable && setHoveredModule(module.id)}
          onPointerOut={() => setHoveredModule(null)}
        >
          <meshStandardMaterial
            color={module.color}
            metalness={0.7}
            roughness={0.3}
            emissive={hoveredModule === module.id ? module.color : '#000000'}
            emissiveIntensity={hoveredModule === module.id ? 0.5 : 0}
          />
        </Box>
      ))}
      
      {/* Radiators */}
      <Box position={[-6, 0, 0]} args={[2, 0.1, 4]}>
        <meshStandardMaterial color="#666666" metalness={0.8} roughness={0.2} />
      </Box>
      <Box position={[6, 0, 0]} args={[2, 0.1, 4]}>
        <meshStandardMaterial color="#666666" metalness={0.8} roughness={0.2} />
      </Box>
      
      {/* Docking ports */}
      <Cylinder position={[-4, 0, 0]} args={[0.5, 0.5, 1]} rotation={[0, 0, Math.PI / 2]}>
        <meshStandardMaterial color="#555555" metalness={0.6} roughness={0.4} />
      </Cylinder>
      <Cylinder position={[4, 0, 0]} args={[0.5, 0.5, 1]} rotation={[0, 0, Math.PI / 2]}>
        <meshStandardMaterial color="#555555" metalness={0.6} roughness={0.4} />
      </Cylinder>
    </group>
  )
}

// Preload the model for better performance
useGLTF.preload('/models/iss/ISS_stationary.glb')

export default RealISSModel
