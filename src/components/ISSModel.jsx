import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Box, Cylinder, Sphere } from '@react-three/drei'
import * as THREE from 'three'

const ISSModel = ({ onModuleClick }) => {
  const groupRef = useRef()
  const [hoveredModule, setHoveredModule] = useState(null)

  // Simplified ISS structure with labeled modules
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
      // Map module IDs to data keys
      const dataKey = module.id === 'tranquility' ? 'tranquility' : module.id
      onModuleClick({
        id: module.id,
        name: module.label,
        ...require('../utils/api').issModulesData[dataKey],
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

export default ISSModel
