import { useState, useEffect, useRef, Suspense, useMemo } from 'react'
import { Canvas, useThree, useFrame } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera, Stars, useGLTF } from '@react-three/drei'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Camera, MapPin, Clock, Gauge, Calendar, Download, RefreshCw, Info, X, Eye, EyeOff, Play, Pause, RotateCcw, Sunrise, Sunset, Layers, SkipBack, SkipForward } from 'lucide-react'
import { getISSPosition, getEPICImages, getNASAImages, getEONETEvents, getNASAImageByCoords, getISSImagesByLocation } from '../utils/api'
import { formatDate, getLocationName } from '../utils/helpers'
import EarthModel from './EarthModel'
import * as THREE from 'three'

// ISS Interior View Component - Shows ISS from inside
const ISSInteriorView = ({ visible, issPosition }) => {
  const { scene } = useGLTF('/models/iss/ISS_stationary.glb')
  
  if (!visible || !issPosition) return null
  
  return (
    <primitive 
      object={scene.clone()} 
      scale={0.0015}
      position={[issPosition.x, issPosition.y, issPosition.z]}
      rotation={[0, 0, 0]}
    />
  )
}
// ISS Stationary Model Component - Uses LIVE position or calculated
const ISSStationaryModel = ({ visible, scale = 0.0001, timeOfDay, isPlaying, cameraInside, liveIssData }) => {
  const { scene } = useGLTF('/models/iss/ISS_stationary.glb')
  const groupRef = useRef()
  const issRef = useRef()
  const earthRotationRef = useRef(0)
  const [trailPoints, setTrailPoints] = useState([])
  const [currentOrbit, setCurrentOrbit] = useState(0)
  const { camera } = useThree()
  
  // Convert lat/lon to 3D position
  const latLonTo3D = (lat, lon, alt) => {
    const phi = (90 - lat) * (Math.PI / 180)
    const theta = (lon + 180) * (Math.PI / 180)
    const radius = 1 + (alt / 6371) * 0.4
    
    const x = -(radius * Math.sin(phi) * Math.cos(theta))
    const z = radius * Math.sin(phi) * Math.sin(theta)
    const y = radius * Math.cos(phi)
    
    return { x, y, z }
  }
  
  useFrame((state, delta) => {
    if (groupRef.current && visible) {
      let rotatedX, y, rotatedZ
      let orbitNumber = 0
      
      // Use LIVE ISS position when not playing
      if (!isPlaying && liveIssData && liveIssData.latitude !== undefined) {
        const pos = latLonTo3D(liveIssData.latitude, liveIssData.longitude, liveIssData.altitude || 420)
        rotatedX = pos.x
        y = pos.y
        rotatedZ = pos.z
      } else {
        // Calculate position for animation
        const orbitalPeriod = 1.545
        const earthRotationPerOrbit = (360 / 24) * orbitalPeriod
        const issAngle = (timeOfDay / orbitalPeriod) * Math.PI * 2
        orbitNumber = Math.floor(timeOfDay / orbitalPeriod)
        const earthRotation = (orbitNumber * earthRotationPerOrbit) * (Math.PI / 180)
        
        const inclination = 51.6 * (Math.PI / 180)
        const orbitalRadius = 1.4
        
        const x = orbitalRadius * Math.cos(issAngle)
        y = orbitalRadius * Math.sin(issAngle) * Math.sin(inclination)
        const z = orbitalRadius * Math.sin(issAngle) * Math.cos(inclination)
        
        rotatedX = x * Math.cos(earthRotation) - z * Math.sin(earthRotation)
        rotatedZ = x * Math.sin(earthRotation) + z * Math.cos(earthRotation)
      }
      
      if (issRef.current && visible) {
        issRef.current.position.set(rotatedX, y, rotatedZ)
        issRef.current.lookAt(0, 0, 0)
        issRef.current.rotateY(Math.PI / 2)
      }
      
      // Inside view: Camera stays at ISS position, Earth rotates
      // Outside view: Camera is free, ISS orbits
      if (cameraInside && camera) {
        // Keep camera at ISS orbital position
        camera.position.set(rotatedX, y, rotatedZ)
        camera.lookAt(0, 0, 0)
      }
      
      setCurrentOrbit(orbitNumber)
    }
  })
  
  // Generate full 24-hour ground track (all 15.5 orbits)
  const orbitalPaths = useMemo(() => {
    const paths = []
    const inclination = 51.6 * (Math.PI / 180)
    const orbitalRadius = 1.4
    const orbitalPeriod = 1.545 // hours per orbit
    const earthRotationPerOrbit = (360 / 24) * orbitalPeriod // ~23.2° per orbit
    const totalOrbits = Math.ceil(24 / orbitalPeriod) // 16 orbits to cover full day
    
    // Generate all orbital paths for a complete day
    for (let orbitNum = 0; orbitNum < totalOrbits; orbitNum++) {
      const points = []
      const earthRotation = (orbitNum * earthRotationPerOrbit) * (Math.PI / 180)
      
      for (let i = 0; i <= 360; i += 3) {
        const angle = (i / 360) * Math.PI * 2
        const x = orbitalRadius * Math.cos(angle)
        const y = orbitalRadius * Math.sin(angle) * Math.sin(inclination)
        const z = orbitalRadius * Math.sin(angle) * Math.cos(inclination)
        
        // Apply Earth rotation offset (westward drift)
        const rotatedX = x * Math.cos(earthRotation) - z * Math.sin(earthRotation)
        const rotatedZ = x * Math.sin(earthRotation) + z * Math.cos(earthRotation)
        
        points.push(new THREE.Vector3(rotatedX, y, rotatedZ))
      }
      paths.push({ points, orbitNumber: orbitNum })
    }
    return paths
  }, [])
  
  return (
    <group ref={groupRef}>
      {/* All 16 orbital paths showing complete 24-hour ground track */}
      {visible && orbitalPaths.map((path, index) => {
        const isCurrent = path.orbitNumber === currentOrbit
        const isPast = path.orbitNumber < currentOrbit
        const isFuture = path.orbitNumber > currentOrbit
        
        return (
          <line key={index}>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                count={path.points.length}
                array={new Float32Array(path.points.flatMap(p => [p.x, p.y, p.z]))}
                itemSize={3}
              />
            </bufferGeometry>
            <lineBasicMaterial 
              color={isCurrent ? "#00ffff" : isPast ? "#ff6b6b" : "#4a90e2"} 
              transparent 
              opacity={isCurrent ? 0.7 : isPast ? 0.3 : 0.2} 
            />
          </line>
        )
      })}
      
      {/* Yellow trail removed */}
      
      {visible && (
        <group ref={issRef}>
          <primitive 
            object={scene.clone()} 
            scale={scale}
          />
        </group>
      )}
    </group>
  )
}

const CupolaView = ({ onBack }) => {
  const [issData, setIssData] = useState(null)
  const [earthImages, setEarthImages] = useState([])
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [showStats, setShowStats] = useState(true)
  const [selectedLocation, setSelectedLocation] = useState(null)
  const [locationData, setLocationData] = useState(null)
  const [locationPhotos, setLocationPhotos] = useState([])
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0)
  const [aiAnalysis, setAiAnalysis] = useState('')
  const [eonetEvents, setEonetEvents] = useState([])
  const [cameraInside, setCameraInside] = useState(true)
  const [timeOfDay, setTimeOfDay] = useState(0) // Start at 0, will be set from ISS data
  const [isPlaying, setIsPlaying] = useState(false)
  const [timeScale, setTimeScale] = useState('hours') // 'hours', 'days', 'weeks', 'months', 'years'
  const [timeValue, setTimeValue] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [issVelocity, setIssVelocity] = useState(0)
  const [initialIssTime, setInitialIssTime] = useState(null)
  const canvasRef = useRef()

  useEffect(() => {
    fetchISSData()
    fetchEarthImages()
    fetchEONETData()
    
    // Update ISS position every 5 seconds
    const interval = setInterval(fetchISSData, 5000)
    return () => clearInterval(interval)
  }, [selectedDate])

  const fetchISSData = async () => {
    const data = await getISSPosition()
    setIssData(data)
    
    // Set initial time based on ISS timestamp (only once)
    if (!initialIssTime && data && data.timestamp) {
      const issDate = new Date(data.timestamp * 1000)
      const hours = issDate.getUTCHours()
      const minutes = issDate.getUTCMinutes()
      const seconds = issDate.getUTCSeconds()
      const timeInHours = hours + minutes / 60 + seconds / 3600
      
      setInitialIssTime(timeInHours)
      setTimeOfDay(timeInHours)
      setTimeValue(timeInHours)
      setIssVelocity(data.velocity / 1000) // Convert m/s to km/s
    }
  }

  const fetchEarthImages = async () => {
    setLoading(true)
    
    // Try EPIC API first
    const epicImages = await getEPICImages(selectedDate)
    if (epicImages.length > 0) {
      setEarthImages(epicImages)
      setLoading(false)
      return
    }
    
    // Fallback to NASA Image API
    const nasaImages = await getNASAImages('ISS Earth view', 20)
    setEarthImages(nasaImages)
    setLoading(false)
  }

  const fetchEONETData = async () => {
    const events = await getEONETEvents()
    setEonetEvents(events)
  }

  const handleLocationClick = async (lat, lon) => {
    setSelectedLocation({ lat, lon })
    setLoading(true)
    setCurrentPhotoIndex(0)
    
    try {
      // Fetch main location data
      const data = await getNASAImageByCoords(lat, lon)
      setLocationData(data)
      
      // Fetch multiple photos from ISS and satellites
      const issPhotos = await getISSImagesByLocation(lat, lon)
      const epicPhotos = await getEPICImages()
      
      // Combine all photos
      const allPhotos = [
        data,
        ...issPhotos.slice(0, 5),
        ...epicPhotos.slice(0, 3)
      ].filter(Boolean)
      
      setLocationPhotos(allPhotos)
      
      // Generate AI analysis
      const analysis = await generateAIAnalysis(lat, lon, data, eonetEvents)
      setAiAnalysis(analysis)
      
    } catch (error) {
      console.error('Error fetching location data:', error)
    } finally {
      setLoading(false)
    }
  }
  
  // Generate AI analysis of the location
  const generateAIAnalysis = async (lat, lon, imageData, events) => {
    // Find nearby events
    const nearbyEvents = events.filter(event => {
      const [eLon, eLat] = event.coordinates
      const distance = Math.sqrt(
        Math.pow(eLat - lat, 2) + Math.pow(eLon - lon, 2)
      )
      return distance < 15 // Within ~15 degrees
    })
    
    // Determine geographic region
    let region = 'Ocean'
    if (Math.abs(lat) < 23.5) region = 'Tropical region'
    else if (Math.abs(lat) < 66.5) region = 'Temperate zone'
    else region = 'Polar region'
    
    // Determine hemisphere
    const hemisphere = lat >= 0 ? 'Northern Hemisphere' : 'Southern Hemisphere'
    const eastWest = lon >= 0 ? 'Eastern' : 'Western'
    
    // Build analysis
    let analysis = `📍 **Location Analysis**\n\n`
    analysis += `**Coordinates:** ${lat.toFixed(2)}°${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(2)}°${lon >= 0 ? 'E' : 'W'}\n\n`
    analysis += `**Geographic Context:**\n`
    analysis += `• Located in the ${hemisphere}, ${eastWest} hemisphere\n`
    analysis += `• Climate zone: ${region}\n\n`
    
    if (nearbyEvents.length > 0) {
      analysis += `⚠️ **Active Events Detected:**\n`
      nearbyEvents.slice(0, 3).forEach(event => {
        analysis += `• ${event.title} (${event.categories.join(', ')})\n`
      })
      analysis += `\n`
    }
    
    analysis += `🛰️ **Satellite Observations:**\n`
    if (imageData) {
      analysis += `• Latest imagery captured: ${new Date(imageData.date).toLocaleDateString()}\n`
      analysis += `• Source: ${imageData.description || 'NASA/ISS'}\n`
    }
    analysis += `• ISS passes over this location multiple times daily\n`
    analysis += `• Orbital altitude: ~420 km above Earth's surface\n\n`
    
    analysis += `🌍 **Environmental Insights:**\n`
    if (Math.abs(lat) < 10) {
      analysis += `• Equatorial region with high biodiversity\n`
      analysis += `• Experiences minimal seasonal variation\n`
    } else if (Math.abs(lat) > 60) {
      analysis += `• Polar region with extreme seasonal changes\n`
      analysis += `• Important for climate monitoring\n`
    } else {
      analysis += `• Mid-latitude region with distinct seasons\n`
      analysis += `• Key area for agricultural and urban monitoring\n`
    }
    
    return analysis
  }

  const handleResetView = () => {
    setSelectedLocation(null)
    setLocationData(null)
  }

  // Timeline animation - REAL TIME (1 second = 1 second)
  useEffect(() => {
    if (!isPlaying) return
    
    const interval = setInterval(() => {
      setSeconds(prev => prev + 1)
      setTimeValue(prev => {
        const next = prev + (1 / 3600) // 1 second in hours
        const max = getMaxValue()
        return next >= max ? 0 : next
      })
      // ISS velocity: ~7.66 km/s
      setIssVelocity(7.66)
    }, 1000) // Update every 1 second = 1 real ISS second
    
    return () => clearInterval(interval)
  }, [isPlaying, timeScale])

  // Calculate sun position based on time
  const getSunPosition = () => {
    const angle = (timeOfDay / 24) * Math.PI * 2 - Math.PI / 2
    return [
      Math.cos(angle) * 10,
      Math.sin(angle) * 10,
      5
    ]
  }

  // Calculate lighting intensity based on time
  const getLightingIntensity = () => {
    const hour = timeOfDay % 24
    // Peak at noon (12), minimum at midnight (0/24)
    const intensity = Math.max(0.2, Math.sin((hour / 24) * Math.PI * 2 - Math.PI / 2) * 0.8 + 0.5)
    return intensity
  }

  // Get time label based on scale
  const getTimeLabel = () => {
    switch(timeScale) {
      case 'hours':
        const hours = Math.floor(timeValue)
        const minutes = Math.floor((timeValue % 1) * 60)
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`
      case 'days':
        return `Day ${Math.floor(timeValue + 1)}`
      case 'weeks':
        return `Week ${Math.floor(timeValue + 1)}`
      case 'months':
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        return monthNames[Math.floor(timeValue % 12)]
      case 'years':
        return `Year ${Math.floor(timeValue + 2024)}`
      default:
        return '00:00'
    }
  }
  
  // Get max value for current scale
  const getMaxValue = () => {
    switch(timeScale) {
      case 'hours': return 24
      case 'days': return 365
      case 'weeks': return 52
      case 'months': return 12
      case 'years': return 10
      default: return 24
    }
  }
  
  // Update timeOfDay based on timeValue and scale
  useEffect(() => {
    if (timeScale === 'hours') {
      setTimeOfDay(timeValue)
    } else {
      // For other scales, cycle through 24 hours based on value
      setTimeOfDay((timeValue % 1) * 24)
    }
  }, [timeValue, timeScale])

  const handleTakePhoto = () => {
    const canvas = document.querySelector('canvas')
    if (canvas) {
      const link = document.createElement('a')
      link.download = `iss-view-${Date.now()}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    }
  }

  const handleDateChange = (e) => {
    setSelectedDate(new Date(e.target.value))
  }

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % earthImages.length)
  }

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + earthImages.length) % earthImages.length)
  }

  return (
    <div className="w-full h-screen relative">
      {/* Back Button */}
      <motion.button
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={onBack}
        className="absolute top-6 left-6 z-20 glass rounded-full p-3 hover:bg-white hover:bg-opacity-20 transition-all"
      >
        <ArrowLeft size={24} />
      </motion.button>

      {/* Title */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute top-6 left-1/2 transform -translate-x-1/2 z-20 text-center"
      >
        <h2 className="text-3xl md:text-4xl font-bold">Cupola View</h2>
        <p className="text-sm text-gray-400 mt-1">Earth from the ISS Observatory</p>
      </motion.div>

      {/* ISS Stats Panel */}
      <AnimatePresence>
        {showStats && issData && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="absolute top-24 left-6 z-20 glass rounded-xl p-4 max-w-xs"
          >
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <MapPin size={18} className="text-green-400" />
              ISS Position (Live)
            </h3>
            
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <MapPin size={16} className="text-blue-400" />
                <span className="text-gray-400">Location:</span>
                <span className="font-mono">
                  {issData.latitude.toFixed(2)}°, {issData.longitude.toFixed(2)}°
                </span>
              </div>
              
              <div className="flex items-center gap-2">
                <Gauge size={16} className="text-yellow-400" />
                <span className="text-gray-400">Altitude:</span>
                <span className="font-mono">{issData.altitude.toFixed(0)} km</span>
              </div>
              
              <div className="flex items-center gap-2">
                <Gauge size={16} className="text-red-400" />
                <span className="text-gray-400">Velocity:</span>
                <span className="font-mono">{issData.velocity.toFixed(0)} km/h</span>
              </div>
              
              <div className="flex items-center gap-2">
                <MapPin size={16} className="text-purple-400" />
                <span className="text-gray-400">Over:</span>
                <span>{getLocationName(issData.latitude, issData.longitude)}</span>
              </div>
              
              <div className="flex items-center gap-2">
                <Clock size={16} className="text-cyan-400" />
                <span className="text-gray-400">Updated:</span>
                <span className="text-xs">{new Date(issData.timestamp * 1000).toLocaleTimeString()}</span>
              </div>
            </div>
            
            <button
              onClick={fetchISSData}
              className="mt-3 w-full flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 bg-opacity-50 rounded-lg hover:bg-opacity-70 transition-all text-sm"
            >
              <RefreshCw size={14} />
              Refresh Position
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ISS Time & Controls Panel - Below Position */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="absolute top-[340px] left-6 z-20 glass rounded-xl p-4 max-w-xs"
      >
        <h3 className="font-semibold mb-3 flex items-center gap-2">
          <Clock size={18} className="text-blue-400" />
          ISS Time & Controls
        </h3>
        
        {/* Current Time Display */}
        <div className="flex items-center gap-3 mb-4 p-3 bg-black bg-opacity-30 rounded-lg">
          {timeOfDay >= 6 && timeOfDay < 18 ? (
            <Sunrise size={32} className="text-yellow-400" />
          ) : (
            <Sunset size={32} className="text-orange-400" />
          )}
          <div>
            <p className="text-xs text-gray-400">Current Time</p>
            <p className="text-3xl font-mono font-bold">{getTimeLabel()}</p>
            <p className="text-xs text-gray-400 mt-1">
              {timeOfDay >= 6 && timeOfDay < 18 ? 'Day ☀️' : 'Night 🌙'}
            </p>
          </div>
        </div>

        {/* View Toggle and Reset */}
        <div className="flex gap-2 mb-3">
          <button
            onClick={() => setCameraInside(!cameraInside)}
            className={`flex-1 px-3 py-2 rounded-lg transition-all flex items-center justify-center gap-2 text-sm font-semibold ${
              cameraInside 
                ? 'bg-blue-600 bg-opacity-70 hover:bg-opacity-90' 
                : 'bg-purple-600 bg-opacity-70 hover:bg-opacity-90'
            }`}
            title={cameraInside ? 'Switch to outside view to see ISS orbit' : 'Switch to inside view from ISS'}
          >
            {cameraInside ? <Eye size={14} /> : <EyeOff size={14} />}
            {cameraInside ? 'Inside View' : 'Outside View'}
          </button>
          
          <button
            onClick={() => {
              setTimeValue(0)
              setIsPlaying(false)
            }}
            className="px-3 py-2 bg-gray-700 bg-opacity-50 hover:bg-opacity-70 rounded-lg transition-all"
            title="Reset"
          >
            <RotateCcw size={14} />
          </button>
        </div>

        {/* Time Scale Selector */}
        <div className="mb-3">
          <p className="text-xs text-gray-400 mb-2">Time Scale:</p>
          <div className="grid grid-cols-3 gap-1">
            {['hours', 'days', 'weeks', 'months', 'years'].map(scale => (
              <button
                key={scale}
                onClick={() => {
                  setTimeScale(scale)
                  setTimeValue(0)
                  setIsPlaying(false)
                }}
                className={`px-2 py-1.5 rounded text-xs transition-all ${
                  timeScale === scale
                    ? 'bg-purple-600 bg-opacity-70 font-semibold'
                    : 'bg-gray-700 bg-opacity-50 hover:bg-opacity-70'
                }`}
              >
                {scale.charAt(0).toUpperCase() + scale.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Play/Pause */}
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className={`w-full p-2.5 rounded-lg transition-all flex items-center justify-center gap-2 text-sm font-semibold mb-3 ${
            isPlaying 
              ? 'bg-red-600 bg-opacity-70 hover:bg-opacity-90' 
              : 'bg-green-600 bg-opacity-70 hover:bg-opacity-90'
          }`}
        >
          {isPlaying ? <Pause size={16} /> : <Play size={16} />}
          {isPlaying ? 'Pause Animation' : 'Play Animation'}
        </button>

        {/* Timeline Slider */}
        <div className="mb-3">
          <input
            type="range"
            min="0"
            max={getMaxValue()}
            step="0.1"
            value={timeValue}
            onChange={(e) => setTimeValue(parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
            style={{
              background: `linear-gradient(to right, 
                #1a1a2e 0%, 
                #ffa500 ${(timeValue / getMaxValue()) * 100}%, 
                #1a1a2e ${(timeValue / getMaxValue()) * 100}%)`
            }}
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>Start</span>
            <span className="font-semibold text-white capitalize">{timeScale}</span>
            <span>End ({getMaxValue()})</span>
          </div>
        </div>

        {/* Movement Stats */}
        <div className="text-xs bg-gray-900 bg-opacity-40 rounded-lg p-2.5 space-y-1">
          <div className="flex justify-between">
            <span className="text-gray-400">Elapsed:</span>
            <span className="font-mono text-white">{Math.floor(seconds / 60)}m {seconds % 60}s</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Velocity:</span>
            <span className="font-mono text-cyan-400">{issVelocity.toFixed(2)} km/s</span>
          </div>
        </div>

        {/* Info Text */}
        <div className="text-xs text-gray-400 bg-blue-900 bg-opacity-20 rounded-lg p-2.5 border border-blue-500 border-opacity-30">
          <p className="font-semibold text-blue-300 mb-1">
            {cameraInside ? '🌅 Inside View - Cupola Window' : '🛰️ Outside View - ISS Orbit'}
          </p>
          <p>
            {cameraInside 
              ? 'Experience 16 sunrises and sunsets every 24 hours as the ISS orbits Earth!' 
              : 'Watch the ISS orbit Earth with its complete 24-hour ground track path!'}
          </p>
        </div>
      </motion.div>

      {/* 3D Canvas */}
      <Canvas ref={canvasRef} shadows>
        <Suspense fallback={null}>
          <PerspectiveCamera 
            makeDefault 
            position={cameraInside ? [1.4, 0, 0] : [0, 2, 5]} 
            fov={75}
            key={cameraInside ? 'inside' : 'outside'}
          />
          <OrbitControls
            enablePan={false}
            enableZoom={true}
            enableRotate={!cameraInside || !isPlaying}
            minDistance={1}
            maxDistance={15}
            autoRotate={false}
            target={[0, 0, 0]}
            enabled={!cameraInside || !isPlaying}
            key={cameraInside ? 'inside-controls' : 'outside-controls'}
          />
          
          {/* Dynamic Lighting - Creates Day/Night on Earth */}
          <ambientLight intensity={0.3} />
          <directionalLight 
            position={getSunPosition()} 
            intensity={2} 
            castShadow 
            color="#ffffff"
          />
          {cameraInside && <pointLight position={[0, 0, 0]} intensity={1} color="#ffffff" />}
          
          {/* Stars */}
          <Stars 
            radius={100} 
            depth={50} 
            count={5000} 
            factor={4} 
            saturation={0} 
            fade 
            speed={1}
          />
          
          {/* ISS Model - only show in outside view */}
          <ISSStationaryModel visible={!cameraInside} scale={0.0015} timeOfDay={timeOfDay} isPlaying={isPlaying} cameraInside={cameraInside} liveIssData={issData} />
          
          {/* Enhanced Cupola Interior Structure - only in inside view */}
          {cameraInside && (
            <group position={[0, 0, 0]}>
              {/* Cupola window frames - 7 windows with glass effect */}
              {/* Main central window (nadir - looking down at Earth) */}
              <mesh position={[0, -0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.25, 0.35, 32]} />
                <meshStandardMaterial color="#2a2a2a" metalness={0.8} roughness={0.2} />
              </mesh>
              {/* Glass pane for central window */}
              <mesh position={[0, -0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.25, 32]} />
                <meshStandardMaterial 
                  color="#88ccff" 
                  transparent 
                  opacity={0.15} 
                  metalness={0.2}
                  roughness={0.1}
                />
              </mesh>
              
              {/* Six side windows arranged in a circle */}
              {[0, 1, 2, 3, 4, 5].map((i) => {
                const angle = (i * Math.PI * 2) / 6
                const radius = 0.4
                const x = Math.cos(angle) * radius
                const z = Math.sin(angle) * radius
                
                return (
                  <group key={i} position={[x, 0, z]}>
                    {/* Window frame */}
                    <mesh rotation={[0, -angle, Math.PI / 4]}>
                      <ringGeometry args={[0.15, 0.2, 32]} />
                      <meshStandardMaterial color="#2a2a2a" metalness={0.8} roughness={0.2} />
                    </mesh>
                    {/* Glass pane */}
                    <mesh rotation={[0, -angle, Math.PI / 4]}>
                      <circleGeometry args={[0.15, 32]} />
                      <meshStandardMaterial 
                        color="#88ccff" 
                        transparent 
                        opacity={0.15} 
                        metalness={0.2}
                        roughness={0.1}
                      />
                    </mesh>
                  </group>
                )
              })}
              
              {/* Cupola structure - truncated cone with details */}
              <mesh position={[0, 0.3, 0]} rotation={[0, 0, 0]}>
                <cylinderGeometry args={[0.5, 0.7, 0.8, 32, 1, true]} />
                <meshStandardMaterial 
                  color="#1a1a1a" 
                  side={THREE.DoubleSide}
                  metalness={0.6}
                  roughness={0.4}
                />
              </mesh>
              
              {/* Structural ribs */}
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                const angle = (i * Math.PI * 2) / 8
                const x = Math.cos(angle) * 0.6
                const z = Math.sin(angle) * 0.6
                return (
                  <mesh key={`rib-${i}`} position={[x, 0.3, z]} rotation={[0, angle, 0]}>
                    <boxGeometry args={[0.03, 0.8, 0.02]} />
                    <meshStandardMaterial color="#444444" metalness={0.7} roughness={0.3} />
                  </mesh>
                )
              })}
              
              {/* Interior panels and equipment */}
              <group position={[0, 0.2, 0]}>
                {/* Control panels with screens */}
                <mesh position={[0.35, 0, 0]} rotation={[0, -Math.PI / 4, 0]}>
                  <boxGeometry args={[0.2, 0.15, 0.05]} />
                  <meshStandardMaterial color="#333333" metalness={0.5} roughness={0.5} />
                </mesh>
                {/* Screen display */}
                <mesh position={[0.35, 0, 0.026]} rotation={[0, -Math.PI / 4, 0]}>
                  <planeGeometry args={[0.18, 0.13]} />
                  <meshStandardMaterial color="#00ff88" emissive="#00ff88" emissiveIntensity={0.3} />
                </mesh>
                
                <mesh position={[-0.35, 0, 0]} rotation={[0, Math.PI / 4, 0]}>
                  <boxGeometry args={[0.2, 0.15, 0.05]} />
                  <meshStandardMaterial color="#333333" metalness={0.5} roughness={0.5} />
                </mesh>
                {/* Screen display */}
                <mesh position={[-0.35, 0, 0.026]} rotation={[0, Math.PI / 4, 0]}>
                  <planeGeometry args={[0.18, 0.13]} />
                  <meshStandardMaterial color="#0088ff" emissive="#0088ff" emissiveIntensity={0.3} />
                </mesh>
                
                {/* Handrails - multiple */}
                <mesh position={[0, 0.3, 0.45]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.02, 0.02, 0.7, 16]} />
                  <meshStandardMaterial color="#888888" metalness={0.7} roughness={0.3} />
                </mesh>
                <mesh position={[0, 0.3, -0.45]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.02, 0.02, 0.7, 16]} />
                  <meshStandardMaterial color="#888888" metalness={0.7} roughness={0.3} />
                </mesh>
                
                {/* Camera equipment */}
                <mesh position={[0.2, -0.1, 0.3]} rotation={[Math.PI / 6, -Math.PI / 4, 0]}>
                  <cylinderGeometry args={[0.04, 0.04, 0.15, 16]} />
                  <meshStandardMaterial color="#222222" metalness={0.8} roughness={0.2} />
                </mesh>
                {/* Camera lens */}
                <mesh position={[0.2, -0.1, 0.38]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.03, 0.03, 0.02, 16]} />
                  <meshStandardMaterial color="#111111" metalness={0.9} roughness={0.1} />
                </mesh>
              </group>
              
              {/* Space Shuttle #1 - Close by */}
              <group position={[4, -3, -8]} rotation={[0.2, Math.PI / 3, 0.1]}>
                {/* Shuttle body */}
                <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.25, 0.25, 2, 16]} />
                  <meshStandardMaterial color="#f0f0f0" metalness={0.6} roughness={0.3} />
                </mesh>
                {/* Shuttle nose */}
                <mesh position={[0, 0, 1]}>
                  <coneGeometry args={[0.25, 0.5, 16]} />
                  <meshStandardMaterial color="#f0f0f0" metalness={0.6} roughness={0.3} />
                </mesh>
                {/* Wings */}
                <mesh position={[0.7, -0.3, 0]} rotation={[0, 0, Math.PI / 6]}>
                  <boxGeometry args={[1, 0.03, 0.6]} />
                  <meshStandardMaterial color="#e0e0e0" metalness={0.5} roughness={0.4} />
                </mesh>
                <mesh position={[-0.7, -0.3, 0]} rotation={[0, 0, -Math.PI / 6]}>
                  <boxGeometry args={[1, 0.03, 0.6]} />
                  <meshStandardMaterial color="#e0e0e0" metalness={0.5} roughness={0.4} />
                </mesh>
                {/* Tail fin */}
                <mesh position={[0, 0.4, -0.8]}>
                  <boxGeometry args={[0.03, 0.5, 0.4]} />
                  <meshStandardMaterial color="#e0e0e0" metalness={0.5} roughness={0.4} />
                </mesh>
                {/* NASA logo area */}
                <mesh position={[0, 0.26, 0.3]}>
                  <boxGeometry args={[0.5, 0.01, 0.3]} />
                  <meshStandardMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={0.3} />
                </mesh>
                {/* Shuttle lights */}
                <pointLight position={[0, 0, 1.5]} intensity={0.8} color="#ffffff" distance={3} />
              </group>
              
              {/* Space Shuttle #2 - Far distance */}
              <group position={[-6, -5, -15]} rotation={[0.1, -Math.PI / 4, -0.1]}>
                <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.15, 0.15, 1.2, 16]} />
                  <meshStandardMaterial color="#ffffff" metalness={0.6} roughness={0.3} />
                </mesh>
                <mesh position={[0, 0, 0.6]}>
                  <coneGeometry args={[0.15, 0.3, 16]} />
                  <meshStandardMaterial color="#ffffff" metalness={0.6} roughness={0.3} />
                </mesh>
                <mesh position={[0.4, -0.15, 0]} rotation={[0, 0, Math.PI / 6]}>
                  <boxGeometry args={[0.6, 0.02, 0.4]} />
                  <meshStandardMaterial color="#e0e0e0" metalness={0.5} roughness={0.4} />
                </mesh>
                <mesh position={[-0.4, -0.15, 0]} rotation={[0, 0, -Math.PI / 6]}>
                  <boxGeometry args={[0.6, 0.02, 0.4]} />
                  <meshStandardMaterial color="#e0e0e0" metalness={0.5} roughness={0.4} />
                </mesh>
                <pointLight position={[0, 0, 0.8]} intensity={0.4} color="#ffffff" distance={2} />
              </group>
              
              {/* Satellite #1 - Hubble-style */}
              <group position={[-3, -4, -10]} rotation={[0.3, Math.PI / 6, 0]}>
                {/* Main body */}
                <mesh>
                  <cylinderGeometry args={[0.3, 0.3, 1.5, 16]} />
                  <meshStandardMaterial color="#c0c0c0" metalness={0.8} roughness={0.2} />
                </mesh>
                {/* Solar panels */}
                <mesh position={[1.2, 0, 0]}>
                  <boxGeometry args={[1.5, 0.02, 0.8]} />
                  <meshStandardMaterial color="#1a4d8f" metalness={0.3} roughness={0.7} />
                </mesh>
                <mesh position={[-1.2, 0, 0]}>
                  <boxGeometry args={[1.5, 0.02, 0.8]} />
                  <meshStandardMaterial color="#1a4d8f" metalness={0.3} roughness={0.7} />
                </mesh>
                {/* Antenna */}
                <mesh position={[0, 0.75, 0]}>
                  <coneGeometry args={[0.1, 0.3, 8]} />
                  <meshStandardMaterial color="#888888" metalness={0.7} roughness={0.3} />
                </mesh>
                <pointLight position={[0, 0, 0]} intensity={0.3} color="#00ff88" distance={2} />
              </group>
              
              {/* Satellite #2 - Communications */}
              <group position={[5, -6, -12]} rotation={[0.2, -Math.PI / 3, 0.1]}>
                <mesh>
                  <boxGeometry args={[0.4, 0.4, 0.6]} />
                  <meshStandardMaterial color="#d0d0d0" metalness={0.7} roughness={0.3} />
                </mesh>
                {/* Solar panels */}
                <mesh position={[0.8, 0, 0]}>
                  <boxGeometry args={[1, 0.02, 1.2]} />
                  <meshStandardMaterial color="#1a4d8f" metalness={0.3} roughness={0.7} />
                </mesh>
                <mesh position={[-0.8, 0, 0]}>
                  <boxGeometry args={[1, 0.02, 1.2]} />
                  <meshStandardMaterial color="#1a4d8f" metalness={0.3} roughness={0.7} />
                </mesh>
                {/* Dish antenna */}
                <mesh position={[0, 0.3, 0.3]} rotation={[Math.PI / 4, 0, 0]}>
                  <cylinderGeometry args={[0.25, 0.15, 0.1, 16]} />
                  <meshStandardMaterial color="#ffffff" metalness={0.8} roughness={0.2} />
                </mesh>
                <pointLight position={[0, 0, 0]} intensity={0.3} color="#0088ff" distance={2} />
              </group>
              
              {/* Dragon Capsule */}
              <group position={[2, -7, -14]} rotation={[0.15, Math.PI / 5, 0]}>
                {/* Capsule body */}
                <mesh>
                  <coneGeometry args={[0.4, 0.8, 16]} />
                  <meshStandardMaterial color="#ffffff" metalness={0.6} roughness={0.3} />
                </mesh>
                {/* Heat shield */}
                <mesh position={[0, -0.4, 0]} rotation={[Math.PI, 0, 0]}>
                  <coneGeometry args={[0.4, 0.15, 16]} />
                  <meshStandardMaterial color="#8b4513" metalness={0.4} roughness={0.6} />
                </mesh>
                {/* Solar panels */}
                <mesh position={[0.6, 0.2, 0]}>
                  <boxGeometry args={[0.8, 0.02, 0.5]} />
                  <meshStandardMaterial color="#1a4d8f" metalness={0.3} roughness={0.7} />
                </mesh>
                <mesh position={[-0.6, 0.2, 0]}>
                  <boxGeometry args={[0.8, 0.02, 0.5]} />
                  <meshStandardMaterial color="#1a4d8f" metalness={0.3} roughness={0.7} />
                </mesh>
                <pointLight position={[0, 0.4, 0]} intensity={0.4} color="#ffffff" distance={2} />
              </group>
              
              {/* Progress/Soyuz Spacecraft */}
              <group position={[-4, -8, -16]} rotation={[0.1, Math.PI / 2, 0]}>
                {/* Main module */}
                <mesh>
                  <cylinderGeometry args={[0.25, 0.25, 1, 16]} />
                  <meshStandardMaterial color="#4a7ba7" metalness={0.6} roughness={0.3} />
                </mesh>
                {/* Docking probe */}
                <mesh position={[0, 0.5, 0]}>
                  <cylinderGeometry args={[0.1, 0.15, 0.3, 16]} />
                  <meshStandardMaterial color="#888888" metalness={0.7} roughness={0.3} />
                </mesh>
                {/* Solar panels */}
                <mesh position={[0.7, 0, 0]}>
                  <boxGeometry args={[1, 0.02, 0.6]} />
                  <meshStandardMaterial color="#1a4d8f" metalness={0.3} roughness={0.7} />
                </mesh>
                <mesh position={[-0.7, 0, 0]}>
                  <boxGeometry args={[1, 0.02, 0.6]} />
                  <meshStandardMaterial color="#1a4d8f" metalness={0.3} roughness={0.7} />
                </mesh>
                <pointLight position={[0, 0.5, 0]} intensity={0.3} color="#ffaa00" distance={2} />
              </group>
              
              {/* Interior lighting - enhanced */}
              <pointLight position={[0, 0.5, 0]} intensity={0.6} color="#ffffff" distance={2} />
              <pointLight position={[0, -0.2, 0]} intensity={0.4} color="#88ccff" distance={1.5} />
              <spotLight position={[0.3, 0.2, 0]} angle={Math.PI / 6} intensity={0.3} color="#00ff88" />
              <spotLight position={[-0.3, 0.2, 0]} angle={Math.PI / 6} intensity={0.3} color="#0088ff" />
            </group>
          )}
          
          {/* Earth */}
          <EarthModel 
            issPosition={issData}
            onLocationClick={handleLocationClick}
            eonetEvents={eonetEvents}
            educationalMode={false}
            rotateEarth={cameraInside && isPlaying}
            earthRotation={cameraInside ? (timeOfDay / 24) * Math.PI * 2 * 15.5 : 0}
          />
        </Suspense>
      </Canvas>


      {/* Enhanced Location Info Panel with Photo Gallery & AI Analysis */}
      <AnimatePresence>
        {selectedLocation && locationData && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="absolute top-6 right-6 z-30 glass rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <button
              onClick={() => setSelectedLocation(null)}
              className="absolute top-4 right-4 p-2 hover:bg-white hover:bg-opacity-10 rounded-full transition-all z-10"
            >
              <X size={20} />
            </button>
            
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <MapPin className="text-blue-400" />
              Earth Location Analysis
            </h3>
            
            <div className="space-y-4">
              {/* Photo Gallery Section */}
              <div>
                <h4 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <Camera size={18} className="text-green-400" />
                  Satellite & ISS Photos ({locationPhotos.length})
                </h4>
                
                {/* Main Photo Display */}
                {locationPhotos[currentPhotoIndex]?.imageUrl && (
                  <div className="relative mb-3">
                    <img 
                      src={locationPhotos[currentPhotoIndex].imageUrl} 
                      alt={locationPhotos[currentPhotoIndex].title}
                      className="w-full h-48 object-cover rounded-xl"
                      onError={(e) => {
                        e.target.src = 'https://images-assets.nasa.gov/image/iss065e000001/iss065e000001~medium.jpg'
                      }}
                    />
                    
                    {/* Photo Navigation */}
                    {locationPhotos.length > 1 && (
                      <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 flex gap-2">
                        <button
                          onClick={() => setCurrentPhotoIndex((prev) => (prev - 1 + locationPhotos.length) % locationPhotos.length)}
                          className="glass rounded-full p-2 hover:bg-white hover:bg-opacity-20 transition-all"
                        >
                          <SkipBack size={16} />
                        </button>
                        <div className="glass rounded-full px-4 py-2 text-xs font-mono">
                          {currentPhotoIndex + 1} / {locationPhotos.length}
                        </div>
                        <button
                          onClick={() => setCurrentPhotoIndex((prev) => (prev + 1) % locationPhotos.length)}
                          className="glass rounded-full p-2 hover:bg-white hover:bg-opacity-20 transition-all"
                        >
                          <SkipForward size={16} />
                        </button>
                      </div>
                    )}
                  </div>
                )}
                
                {/* Photo Info - Compact */}
                <div className="bg-black bg-opacity-30 rounded-lg p-2 space-y-1">
                  <p className="font-semibold text-xs truncate">{locationPhotos[currentPhotoIndex]?.title}</p>
                  {locationPhotos[currentPhotoIndex]?.date && (
                    <div className="flex items-center gap-1 text-xs text-gray-400">
                      <Clock size={12} />
                      <span>{formatDate(locationPhotos[currentPhotoIndex].date)}</span>
                    </div>
                  )}
                </div>
                
                {/* Thumbnail Gallery - Compact */}
                {locationPhotos.length > 1 && (
                  <div className="grid grid-cols-5 gap-1">
                    {locationPhotos.slice(0, 5).map((photo, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentPhotoIndex(idx)}
                        className={`relative rounded overflow-hidden transition-all ${
                          idx === currentPhotoIndex ? 'ring-2 ring-blue-400' : 'opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img 
                          src={photo.imageUrl} 
                          alt={photo.title}
                          className="w-full h-12 object-cover"
                          onError={(e) => {
                            e.target.src = 'https://images-assets.nasa.gov/image/iss065e000001/iss065e000001~thumb.jpg'
                          }}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              {/* AI Analysis Section */}
              <div>
                <h4 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <Info size={18} className="text-purple-400" />
                  AI-Powered Analysis
                </h4>
                
                <div className="bg-gradient-to-br from-purple-900 to-blue-900 bg-opacity-20 rounded-xl p-3 border border-purple-500 border-opacity-30 space-y-2">
                  {aiAnalysis.split('\n\n').map((section, idx) => (
                    <div key={idx} className="text-xs leading-relaxed">
                      {section.split('\n').map((line, lineIdx) => {
                        if (line.includes('**') || line.startsWith('📍') || line.startsWith('⚠️') || line.startsWith('🛰️') || line.startsWith('🌍')) {
                          return <p key={lineIdx} className="font-bold text-white mb-1">{line.replace(/\*\*/g, '')}</p>
                        }
                        return <p key={lineIdx} className="text-gray-300 ml-2">{line}</p>
                      })}
                    </div>
                  ))}
                </div>
                
                {/* Location Coordinates - Compact */}
                <div className="bg-black bg-opacity-30 rounded-lg p-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                      <MapPin size={14} className="text-blue-400" />
                      <span className="font-semibold">Coordinates</span>
                    </div>
                    <p className="font-mono text-sm text-white">
                      {selectedLocation.lat.toFixed(2)}°, {selectedLocation.lon.toFixed(2)}°
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading Indicator */}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center z-30 bg-black bg-opacity-50">
          <div className="glass rounded-xl p-6 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-3"></div>
            <p className="text-gray-300">Loading Earth imagery...</p>
          </div>
        </div>
      )}

      {/* Cupola Window Frame Overlay - Only in Inside View */}
      <AnimatePresence>
        {cameraInside && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 pointer-events-none z-10"
          >
            {/* Window Frame Overlay */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative w-full h-full max-w-4xl max-h-4xl">
                {/* Central circular window frame - Main nadir window */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full border-8 border-gray-800 border-opacity-40 shadow-2xl">
                  {/* Window cross-hairs/supports */}
                  <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-700 bg-opacity-30 transform -translate-y-1/2"></div>
                  <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-gray-700 bg-opacity-30 transform -translate-x-1/2"></div>
                </div>
                
                {/* Side windows - 6 smaller circular frames */}
                {[0, 1, 2, 3, 4, 5].map((i) => {
                  const angle = (i * 60) - 90 // Start from top
                  const radius = 280 // Distance from center
                  const x = Math.cos((angle * Math.PI) / 180) * radius
                  const y = Math.sin((angle * Math.PI) / 180) * radius
                  
                  return (
                    <div
                      key={i}
                      className="absolute top-1/2 left-1/2 w-32 h-32 rounded-full border-4 border-gray-800 border-opacity-30 shadow-lg"
                      style={{
                        transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`
                      }}
                    ></div>
                  )
                })}
                
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Preload 3D models
useGLTF.preload('/models/iss/cupola.glb')
useGLTF.preload('/models/iss/ISS_stationary.glb')

export default CupolaView
