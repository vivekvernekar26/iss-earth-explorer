import { useRef, useMemo, useEffect, useState } from 'react'
import { useFrame, useLoader, useThree } from '@react-three/fiber'
import { Sphere, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { latLonToVector3, vector3ToLatLon } from '../utils/helpers'

const EarthModel = ({ 
  issPosition, 
  onLocationClick, 
  eonetEvents = [],
  educationalMode = false,
  dayNightMode = 'day',
  rotateEarth = false,
  earthRotation = 0
}) => {
  const earthRef = useRef()
  const issMarkerRef = useRef()
  const { raycaster, camera, mouse } = useThree()
  
  // Apply rotation to Earth when in inside view
  useEffect(() => {
    if (earthRef.current && rotateEarth) {
      earthRef.current.rotation.y = earthRotation
    }
  }, [rotateEarth, earthRotation])
  
  // Load NASA Blue Marble texture
  const earthTexture = useMemo(() => {
    const loader = new THREE.TextureLoader()
    return loader.load(
      'https://unpkg.com/three-globe@2.31.0/example/img/earth-blue-marble.jpg',
      undefined,
      undefined,
      () => {
        console.warn('Using fallback Earth texture')
      }
    )
  }, [])

  // Calculate ISS marker position
  const issMarkerPosition = useMemo(() => {
    if (!issPosition) return [0, 0, 1.1]
    return latLonToVector3(issPosition.latitude, issPosition.longitude, 1.1)
  }, [issPosition])

  // Handle Earth click
  const handleEarthClick = (event) => {
    event.stopPropagation()
    if (onLocationClick && event.point) {
      const { lat, lon } = vector3ToLatLon(event.point.x, event.point.y, event.point.z)
      onLocationClick(lat, lon)
    }
  }

  useFrame((state) => {
    // Earth does NOT rotate - stays stationary
    
    if (issMarkerRef.current) {
      // Pulse effect for ISS marker
      const scale = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.2
      issMarkerRef.current.scale.set(scale, scale, scale)
    }
  })

  return (
    <group>
      {/* Earth - Textured Sphere (Always Visible) */}
      <Sphere 
        ref={earthRef} 
        args={[1, 64, 64]}
        onClick={handleEarthClick}
      >
        <meshStandardMaterial
          map={earthTexture}
          roughness={0.7}
          metalness={0.1}
        />
      </Sphere>
      
      {/* Subtle Atmosphere glow */}
      <Sphere args={[1.02, 64, 64]}>
        <meshBasicMaterial
          color="#88ccff"
          transparent
          opacity={0.1}
          side={THREE.BackSide}
        />
      </Sphere>
      
      {/* ISS Position Marker - REMOVED */}
      
      {/* EONET Event Markers */}
      {eonetEvents.map((event, index) => {
        const [lon, lat] = event.coordinates
        const position = latLonToVector3(lat, lon, 1.03)
        
        // Color based on event category
        const getEventColor = (categories) => {
          if (categories.includes('Wildfires')) return '#ff4500'
          if (categories.includes('Severe Storms')) return '#4169e1'
          if (categories.includes('Volcanoes')) return '#ff6347'
          return '#ffd700'
        }
        
        return (
          <group key={event.id} position={position}>
            <Sphere args={[0.015, 16, 16]}>
              <meshBasicMaterial 
                color={getEventColor(event.categories)} 
                transparent 
                opacity={0.8}
              />
            </Sphere>
          </group>
        )
      })}
    </group>
  )
}

export default EarthModel
