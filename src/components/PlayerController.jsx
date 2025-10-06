import { useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useKeyboardControls } from '@react-three/drei'
import * as THREE from 'three'

// First Person Player Controller
export const FirstPersonController = ({ children, onPositionChange }) => {
  const { camera } = useThree()
  const velocity = useRef(new THREE.Vector3())
  const direction = useRef(new THREE.Vector3())
  const moveSpeed = 0.15
  const lookSpeed = 0.002
  
  const keys = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
    up: false,
    down: false
  })
  
  useEffect(() => {
    const handleKeyDown = (e) => {
      switch(e.code) {
        case 'KeyW': keys.current.forward = true; break
        case 'KeyS': keys.current.backward = true; break
        case 'KeyA': keys.current.left = true; break
        case 'KeyD': keys.current.right = true; break
        case 'Space': keys.current.up = true; break
        case 'ShiftLeft': keys.current.down = true; break
      }
    }
    
    const handleKeyUp = (e) => {
      switch(e.code) {
        case 'KeyW': keys.current.forward = false; break
        case 'KeyS': keys.current.backward = false; break
        case 'KeyA': keys.current.left = false; break
        case 'KeyD': keys.current.right = false; break
        case 'Space': keys.current.up = false; break
        case 'ShiftLeft': keys.current.down = false; break
      }
    }
    
    const handleMouseMove = (e) => {
      if (document.pointerLockElement) {
        camera.rotation.y -= e.movementX * lookSpeed
        camera.rotation.x -= e.movementY * lookSpeed
        camera.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, camera.rotation.x))
      }
    }
    
    const handleClick = () => {
      document.body.requestPointerLock()
    }
    
    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('keyup', handleKeyUp)
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('click', handleClick)
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('keyup', handleKeyUp)
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('click', handleClick)
    }
  }, [camera])
  
  useFrame(() => {
    direction.current.set(0, 0, 0)
    
    if (keys.current.forward) direction.current.z -= 1
    if (keys.current.backward) direction.current.z += 1
    if (keys.current.left) direction.current.x -= 1
    if (keys.current.right) direction.current.x += 1
    if (keys.current.up) direction.current.y += 1
    if (keys.current.down) direction.current.y -= 1
    
    if (direction.current.length() > 0) {
      direction.current.normalize()
      
      const forward = new THREE.Vector3(0, 0, -1)
      forward.applyQuaternion(camera.quaternion)
      forward.y = 0
      forward.normalize()
      
      const right = new THREE.Vector3(1, 0, 0)
      right.applyQuaternion(camera.quaternion)
      right.y = 0
      right.normalize()
      
      velocity.current.set(0, 0, 0)
      velocity.current.addScaledVector(forward, -direction.current.z * moveSpeed)
      velocity.current.addScaledVector(right, direction.current.x * moveSpeed)
      velocity.current.y = direction.current.y * moveSpeed
      
      camera.position.add(velocity.current)
      
      if (onPositionChange) {
        onPositionChange(camera.position)
      }
    }
  })
  
  return <group>{children}</group>
}

// Third Person Player Controller (Unity-like)
export const ThirdPersonController = ({ children, onPositionChange }) => {
  const groupRef = useRef()
  const { camera } = useThree()
  const velocity = useRef(new THREE.Vector3())
  const cameraOffset = useRef(new THREE.Vector3(0, 3, 8))
  const targetPosition = useRef(new THREE.Vector3(0, 0, 0))
  const currentRotation = useRef(0)
  const moveSpeed = 0.1
  const rotateSpeed = 0.05
  
  const keys = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
    up: false,
    down: false
  })
  
  useEffect(() => {
    const handleKeyDown = (e) => {
      switch(e.code) {
        case 'KeyW': case 'ArrowUp': keys.current.forward = true; break
        case 'KeyS': case 'ArrowDown': keys.current.backward = true; break
        case 'KeyA': case 'ArrowLeft': keys.current.left = true; break
        case 'KeyD': case 'ArrowRight': keys.current.right = true; break
        case 'Space': keys.current.up = true; break
        case 'ShiftLeft': keys.current.down = true; break
      }
    }
    
    const handleKeyUp = (e) => {
      switch(e.code) {
        case 'KeyW': case 'ArrowUp': keys.current.forward = false; break
        case 'KeyS': case 'ArrowDown': keys.current.backward = false; break
        case 'KeyA': case 'ArrowLeft': keys.current.left = false; break
        case 'KeyD': case 'ArrowRight': keys.current.right = false; break
        case 'Space': keys.current.up = false; break
        case 'ShiftLeft': keys.current.down = false; break
      }
    }
    
    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('keyup', handleKeyUp)
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('keyup', handleKeyUp)
    }
  }, [])
  
  useFrame(() => {
    if (!groupRef.current) return
    
    velocity.current.set(0, 0, 0)
    let isMoving = false
    
    // Movement
    if (keys.current.forward) {
      velocity.current.z -= moveSpeed
      isMoving = true
    }
    if (keys.current.backward) {
      velocity.current.z += moveSpeed
      isMoving = true
    }
    if (keys.current.left) {
      currentRotation.current += rotateSpeed
      isMoving = true
    }
    if (keys.current.right) {
      currentRotation.current -= rotateSpeed
      isMoving = true
    }
    if (keys.current.up) {
      velocity.current.y += moveSpeed
    }
    if (keys.current.down) {
      velocity.current.y -= moveSpeed
    }
    
    // Apply rotation to velocity
    velocity.current.applyAxisAngle(new THREE.Vector3(0, 1, 0), currentRotation.current)
    
    // Update position
    groupRef.current.position.add(velocity.current)
    groupRef.current.rotation.y = currentRotation.current
    
    // Update target position
    targetPosition.current.copy(groupRef.current.position)
    
    // Camera follow (smooth)
    const idealOffset = cameraOffset.current.clone()
    idealOffset.applyAxisAngle(new THREE.Vector3(0, 1, 0), currentRotation.current)
    const idealPosition = targetPosition.current.clone().add(idealOffset)
    
    camera.position.lerp(idealPosition, 0.1)
    camera.lookAt(targetPosition.current.x, targetPosition.current.y + 1, targetPosition.current.z)
    
    if (onPositionChange) {
      onPositionChange(groupRef.current.position, currentRotation.current, isMoving)
    }
  })
  
  return <group ref={groupRef}>{children}</group>
}
