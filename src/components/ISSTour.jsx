import { useState, Suspense, useRef, useEffect } from 'react'
import { Canvas, useThree, useFrame } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera, Environment, Stars } from '@react-three/drei'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, X, Info, Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Mic, MicOff, Send } from 'lucide-react'
import { issModulesData } from '../utils/api'
import { tourStops } from '../utils/tourStops'
import ISSModelReal from './ISSModelReal'
import TourGuide from './TourGuide'
import EarthModel from './EarthModel'
import { voiceNarrator, speakTourNarration, speechRecognizer, askTourGuide } from '../utils/voiceNarration'
import * as THREE from 'three'

// Camera animation component
function AnimatedCamera({ targetPosition, targetLookAt, isAnimating, onAnimationComplete }) {
  const { camera } = useThree()
  const startPosition = useRef(new THREE.Vector3())
  const startLookAt = useRef(new THREE.Vector3(0, 0, 0))
  const progress = useRef(0)

  useFrame((state, delta) => {
    if (isAnimating && targetPosition && targetLookAt) {
      if (progress.current === 0) {
        startPosition.current.copy(camera.position)
        startLookAt.current.set(0, 0, 0)
      }

      progress.current += delta * 0.5 // Animation speed

      if (progress.current >= 1) {
        progress.current = 0
        camera.position.set(...targetPosition)
        camera.lookAt(...targetLookAt)
        if (onAnimationComplete) onAnimationComplete()
      } else {
        // Smooth interpolation
        const t = progress.current
        const eased = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t // Ease in-out

        camera.position.lerpVectors(
          startPosition.current,
          new THREE.Vector3(...targetPosition),
          eased
        )
        
        const lookAtTarget = new THREE.Vector3(...targetLookAt)
        const currentLookAt = new THREE.Vector3().lerpVectors(
          startLookAt.current,
          lookAtTarget,
          eased
        )
        camera.lookAt(currentLookAt)
      }
    }
  })

  return null
}

const ISSTour = ({ onBack }) => {
  const [selectedModule, setSelectedModule] = useState(null)
  const [showInfo, setShowInfo] = useState(true)
  const [tourMode, setTourMode] = useState(false)
  const [currentStopIndex, setCurrentStopIndex] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [voiceEnabled, setVoiceEnabled] = useState(true)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [userQuestion, setUserQuestion] = useState('')
  const [guideResponse, setGuideResponse] = useState('')
  const [conversationHistory, setConversationHistory] = useState([])
  const [chatMessages, setChatMessages] = useState([])
  const [showConversation, setShowConversation] = useState(false)
  const [showQuestionPrompt, setShowQuestionPrompt] = useState(false)
  const [autoMicReady, setAutoMicReady] = useState(false)
  const [showChatPanel, setShowChatPanel] = useState(false)
  const [showInputField, setShowInputField] = useState(false)
  const [voiceInitialized, setVoiceInitialized] = useState(false)
  const chatContainerRef = useRef()
  const controlsRef = useRef()

  // Initialize voice on first user interaction
  const initializeVoice = () => {
    if (!voiceInitialized) {
      // Test speech synthesis
      const testUtterance = new SpeechSynthesisUtterance('')
      window.speechSynthesis.speak(testUtterance)
      setVoiceInitialized(true)
      console.log('✅ Voice initialized by user interaction')
    }
  }

  const modules = Object.entries(issModulesData).map(([key, value]) => ({
    id: key,
    ...value,
  }))

  const currentStop = tourMode ? tourStops[currentStopIndex] : null

  const startTour = () => {
    initializeVoice() // Initialize voice on user interaction
    setTourMode(true)
    setCurrentStopIndex(0)
    setIsAnimating(true)
    setIsPaused(false)
  }

  const stopTour = () => {
    setTourMode(false)
    setIsAnimating(false)
    setIsPaused(false)
  }

  const nextStop = () => {
    if (currentStopIndex < tourStops.length - 1) {
      setCurrentStopIndex(prev => prev + 1)
      setIsAnimating(true)
    } else {
      stopTour()
    }
  }

  const previousStop = () => {
    if (currentStopIndex > 0) {
      setCurrentStopIndex(prev => prev - 1)
      setIsAnimating(true)
    }
  }

  const togglePause = () => {
    setIsPaused(!isPaused)
  }

  const handleAnimationComplete = () => {
    setIsAnimating(false)
    // Start narration after camera animation completes
    if (tourMode && currentStop && voiceEnabled) {
      // Add guide message to chat
      setChatMessages(prev => [...prev, {
        type: 'guide',
        content: currentStop.narration,
        timestamp: Date.now()
      }])
      
      setTimeout(() => {
        speakTourNarration(currentStop, {
          onStart: () => setIsSpeaking(true),
          onEnd: () => {
            setIsSpeaking(false)
            // Auto-open chat panel and show question prompt after narration ends
            setTimeout(() => {
              setShowChatPanel(true)
              setShowQuestionPrompt(true)
              setAutoMicReady(true)
            }, 1000)
          },
          onError: () => setIsSpeaking(false)
        })
      }, 500) // Small delay after camera stops
    }
  }

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight
    }
  }, [chatMessages])

  const toggleVoice = () => {
    const newState = voiceNarrator.toggle()
    setVoiceEnabled(newState)
    if (!newState) {
      setIsSpeaking(false)
    }
  }

  const startListening = () => {
    voiceNarrator.stop() // Stop guide from speaking
    setIsSpeaking(false)
    setShowQuestionPrompt(false)
    setShowInputField(false)
    setAutoMicReady(false)
    
    speechRecognizer.listen({
      onStart: () => setIsListening(true),
      onResult: async (transcript) => {
        setUserQuestion(transcript)
        setIsListening(false)
        
        // Add user message to chat
        setChatMessages(prev => [...prev, {
          type: 'user',
          content: transcript,
          timestamp: Date.now()
        }])
        
        // Get AI response
        const response = await askTourGuide(transcript, currentStop, conversationHistory)
        setGuideResponse(response)
        
        // Add guide response to chat
        setChatMessages(prev => [...prev, {
          type: 'guide',
          content: response,
          timestamp: Date.now()
        }])
        
        // Update conversation history
        setConversationHistory(prev => [
          ...prev,
          { role: 'user', content: transcript },
          { role: 'assistant', content: response }
        ])
        
        // Speak the response
        if (voiceEnabled) {
          voiceNarrator.speak(response, {
            onStart: () => setIsSpeaking(true),
            onEnd: () => {
              setIsSpeaking(false)
              // Show question prompt again after response
              setTimeout(() => {
                setShowQuestionPrompt(true)
                setAutoMicReady(true)
              }, 1000)
            }
          })
        } else {
          // If voice disabled, still show prompt
          setTimeout(() => {
            setShowQuestionPrompt(true)
            setAutoMicReady(true)
          }, 500)
        }
      },
      onError: (error) => {
        console.error('Speech recognition error:', error)
        setIsListening(false)
        setShowQuestionPrompt(true) // Show prompt again so user can try typing
        
        // Show helpful message for network errors
        if (error === 'network') {
          setGuideResponse('I had trouble hearing you due to a network issue. Please type your question instead, or check your internet connection and try again!')
        }
      },
      onEnd: () => setIsListening(false)
    })
  }

  const sendTextQuestion = async () => {
    if (!userQuestion.trim()) return
    
    const question = userQuestion
    setUserQuestion('')
    setShowQuestionPrompt(false)
    setShowInputField(false)
    
    // Add user message to chat
    setChatMessages(prev => [...prev, {
      type: 'user',
      content: question,
      timestamp: Date.now()
    }])
    
    // Get AI response
    const response = await askTourGuide(question, currentStop, conversationHistory)
    setGuideResponse(response)
    
    // Add guide response to chat
    setChatMessages(prev => [...prev, {
      type: 'guide',
      content: response,
      timestamp: Date.now()
    }])
    
    // Update conversation history
    setConversationHistory(prev => [
      ...prev,
      { role: 'user', content: question },
      { role: 'assistant', content: response }
    ])
    
    // Speak the response
    if (voiceEnabled) {
      voiceNarrator.speak(response, {
        onStart: () => setIsSpeaking(true),
        onEnd: () => {
          setIsSpeaking(false)
          // Show question prompt again after response
          setTimeout(() => {
            setShowQuestionPrompt(true)
            setAutoMicReady(true)
          }, 1000)
        }
      })
    } else {
      // If voice disabled, still show prompt
      setTimeout(() => {
        setShowQuestionPrompt(true)
        setAutoMicReady(true)
      }, 500)
    }
  }

  // Stop voice when tour ends
  useEffect(() => {
    if (!tourMode) {
      voiceNarrator.stop()
      setIsSpeaking(false)
    }
  }, [tourMode])

  // Stop voice when component unmounts
  useEffect(() => {
    return () => {
      voiceNarrator.stop()
    }
  }, [])

  // Handle module click - check if it's a bubble click for inside tour
  const handleModuleClick = (module) => {
    if (module.isHotspotClick && module.tourStopId) {
      // Bubble clicked - start inside tour at that specific module
      const tourStopIndex = tourStops.findIndex(stop => stop.id === module.tourStopId)
      if (tourStopIndex !== -1) {
        setTourMode(true)
        setCurrentStopIndex(tourStopIndex)
        setIsAnimating(true)
        setIsPaused(false)
      }
    } else {
      // Regular click - just show module info
      setSelectedModule(module)
    }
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
        <h2 className="text-3xl md:text-4xl font-bold">ISS Tour</h2>
        <p className="text-sm text-gray-400 mt-1">
          {tourMode ? '🧑‍🚀 Your 3D Tour Guide is Ready!' : 'Click bubbles to explore inside modules'}
        </p>
      </motion.div>

      {/* Info Panel */}
      <AnimatePresence>
        {showInfo && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="absolute top-24 right-6 z-20 glass rounded-xl p-4 max-w-sm"
          >
            <button
              onClick={() => setShowInfo(false)}
              className="absolute top-2 right-2 p-1 hover:bg-white hover:bg-opacity-10 rounded"
            >
            </button>
            <div className="flex items-start gap-2 mb-2">
              <Info size={20} className="text-blue-400 flex-shrink-0 mt-0.5" />
              <h3 className="font-semibold">Navigation Tips</h3>
            </div>
            <ul className="text-sm text-gray-300 space-y-1 ml-7">
              <li>• Drag to rotate, scroll to zoom (always)</li>
              <li>• Click colored bubbles for inside tours</li>
              <li>• Use button for full outside tour</li>
              <li>• Controls work during tours too!</li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tour Controls */}
      {!tourMode ? (
        <motion.button
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={startTour}
          className="absolute top-6 right-6 z-20 glass rounded-full px-6 py-3 hover:bg-blue-600 hover:bg-opacity-50 transition-all flex items-center gap-2"
        >
          <Play size={20} />
          <span className="font-semibold">Start Full Outside Tour</span>
        </motion.button>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-6 right-6 z-20 glass rounded-xl p-4 flex items-center gap-3"
        >
          <button
            onClick={previousStop}
            disabled={currentStopIndex === 0}
            className="p-2 hover:bg-white hover:bg-opacity-10 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <SkipBack size={20} />
          </button>
          
          <button
            onClick={togglePause}
            className="p-2 hover:bg-white hover:bg-opacity-10 rounded-lg transition-all"
          >
            {isPaused ? <Play size={20} /> : <Pause size={20} />}
          </button>
          
          <button
            onClick={nextStop}
            disabled={currentStopIndex === tourStops.length - 1}
            className="p-2 hover:bg-white hover:bg-opacity-10 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <SkipForward size={20} />
          </button>
          
          <div className="text-sm font-mono ml-2">
            {currentStopIndex + 1} / {tourStops.length}
          </div>
          
          <button
            onClick={toggleVoice}
            className={`p-2 rounded-lg transition-all ${voiceEnabled ? 'bg-green-600 bg-opacity-50 hover:bg-opacity-70' : 'bg-gray-600 bg-opacity-50 hover:bg-opacity-70'}`}
            title={voiceEnabled ? 'Voice On' : 'Voice Off'}
          >
            {voiceEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>
          
          <button
            onClick={stopTour}
            className="ml-2 px-3 py-1 bg-red-600 bg-opacity-50 hover:bg-opacity-70 rounded-lg text-sm transition-all"
          >
            Exit Tour
          </button>
        </motion.div>
      )}

      {/* 3D Canvas */}
      <Canvas shadows>
        <Suspense fallback={null}>
          <PerspectiveCamera makeDefault position={[0, 5, 15]} fov={60} />
          <OrbitControls
            ref={controlsRef}
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            minDistance={3}
            maxDistance={50}
            autoRotate={!selectedModule && !tourMode}
            autoRotateSpeed={0.5}
            enabled={!isAnimating}
          />
          
          {/* Animated Camera for Tour */}
          {tourMode && currentStop && (
            <AnimatedCamera
              targetPosition={currentStop.position}
              targetLookAt={currentStop.lookAt}
              isAnimating={isAnimating && !isPaused}
              onAnimationComplete={handleAnimationComplete}
            />
          )}
          
          {/* Lighting */}
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 10, 5]} intensity={1.5} castShadow />
          <pointLight position={[-10, -10, -5]} intensity={0.8} />
          <hemisphereLight args={['#ffffff', '#60a5fa', 0.6]} />
          
          {/* Stars */}
          <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
          
          {/* Earth - positioned below ISS */}
          <group position={[0, -30, 0]} scale={20}>
            <EarthModel />
            {/* Additional lighting for Earth */}
            <pointLight position={[0, 5, 0]} intensity={2.5} color="#ffffff" />
            <pointLight position={[5, 0, 5]} intensity={1.2} color="#ffffff" />
            <pointLight position={[-5, 0, -5]} intensity={1.2} color="#ffffff" />
          </group>
          
          {/* ISS Model */}
          <ISSModelReal onModuleClick={handleModuleClick} autoRotate={!tourMode} />
          
          {/* Environment */}
          <Environment preset="night" />
        </Suspense>
      </Canvas>

      {/* 3D Tour Guide Panel - Lower Left Corner */}
      <AnimatePresence>
        {tourMode && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute left-6 bottom-6 z-20 w-64 h-80 rounded-2xl overflow-hidden border-4 border-blue-500 border-opacity-50 shadow-2xl"
          >
            <Canvas shadows camera={{ position: [0, 0, 3], fov: 50 }}>
              <Suspense fallback={null}>
                {/* Lighting for guide */}
                <ambientLight intensity={0.5} />
                <directionalLight position={[5, 5, 5]} intensity={1} />
                <pointLight position={[-5, 5, 5]} intensity={0.5} color="#00aaff" />
                
                {/* Tour Guide Model */}
                <TourGuide 
                  position={[0, -0.5, 0]}
                  visible={true}
                  isSpeaking={isSpeaking}
                  isListening={isListening}
                />
                
                {/* Background */}
                <mesh position={[0, 0, -2]}>
                  <planeGeometry args={[10, 10]} />
                  <meshBasicMaterial color="#0a0a1a" />
                </mesh>
              </Suspense>
            </Canvas>
            
            {/* Status Indicator */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
              <div className="glass rounded-full px-3 py-1 text-xs font-bold text-white flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isSpeaking ? 'bg-green-400 animate-pulse' : isListening ? 'bg-red-400 animate-pulse' : 'bg-blue-400'}`}></div>
                {isSpeaking ? 'Speaking' : isListening ? 'Listening' : 'Ready'}
              </div>
            </div>
            
            {/* Guide Name Tag */}
            <div className="absolute bottom-3 left-3 right-3 glass rounded-xl p-2 text-center">
              <p className="text-white font-bold text-sm">ISS Tour Guide</p>
              <p className="text-gray-300 text-xs">{currentStop?.title || 'Ready to help'}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Speech Bubble from Guide - Beside Panel (Right Side) */}
      <AnimatePresence>
        {tourMode && currentStop && (isSpeaking || guideResponse) && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, x: -20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.9, x: -20 }}
            transition={{ type: "spring", duration: 0.5 }}
            className="absolute left-80 bottom-6 z-20 max-w-lg"
          >
            {/* Interactive Speech Bubble */}
            <div className="relative">
              {/* Module Title Badge */}
              <div className="mb-2 inline-block">
                <div className="glass rounded-full px-4 py-1 border border-blue-400 border-opacity-50">
                  <p className="text-blue-300 text-xs font-bold flex items-center gap-2">
                    <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></span>
                    {currentStop.title}
                  </p>
                </div>
              </div>
              
              {/* Main Speech Bubble */}
              <div className="glass rounded-2xl rounded-bl-none p-5 border-2 border-blue-400 border-opacity-50 shadow-2xl backdrop-blur-xl">
                {/* Speaking Indicator */}
                {isSpeaking && (
                  <div className="flex items-center gap-2 mb-3 pb-3 border-b border-white border-opacity-20">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
                    </div>
                    <span className="text-xs text-green-300 font-bold">🔊 Speaking...</span>
                  </div>
                )}
                
                {/* Narration Text */}
                {isSpeaking && currentStop.narration && (
                  <div>
                    <p className="text-white text-base leading-relaxed mb-3">{currentStop.narration}</p>
                    {currentStop.description && (
                      <p className="text-gray-300 text-sm leading-relaxed italic border-l-2 border-blue-400 pl-3">
                        {currentStop.description}
                      </p>
                    )}
                  </div>
                )}
                
                {/* Response Text */}
                {guideResponse && !isSpeaking && (
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs text-purple-300 font-bold">💬 Answer:</span>
                    </div>
                    <p className="text-white text-base leading-relaxed">{guideResponse}</p>
                  </div>
                )}
              </div>
              
              {/* Pointer to Guide (pointing left) */}
              <div className="absolute left-0 top-1/2 -translate-x-2 -translate-y-1/2 w-4 h-4 bg-blue-400 bg-opacity-30 transform rotate-45 border-l-2 border-b-2 border-blue-400 border-opacity-50"></div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Question Prompt - Yes/No */}
      <AnimatePresence>
        {tourMode && showQuestionPrompt && !showInputField && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute left-80 bottom-6 z-20"
          >
            <div className="glass rounded-2xl p-4 border-2 border-purple-400 border-opacity-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center animate-pulse">
                  <Mic size={20} className="text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-white font-bold text-sm">Any questions?</p>
                  <p className="text-gray-300 text-xs">Would you like to ask me something?</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setShowInputField(true)
                    }}
                    className="px-6 py-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 rounded-full font-bold text-white shadow-lg transition-all transform hover:scale-105"
                  >
                    Yes
                  </button>
                  <button
                    onClick={() => {
                      setShowQuestionPrompt(false)
                      setShowInputField(false)
                    }}
                    className="px-6 py-2 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 rounded-full font-bold text-white shadow-lg transition-all transform hover:scale-105"
                  >
                    No
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Field - Shows after clicking Yes */}
      <AnimatePresence>
        {tourMode && showInputField && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute left-80 bottom-6 z-20 w-96"
          >
            <div className="glass rounded-2xl p-4 border-2 border-purple-400 border-opacity-50 space-y-3">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center">
                    <Mic size={20} className="text-white" />
                  </div>
                  <div>
                    <p className="text-white font-bold text-sm">Ask your question</p>
                    <p className="text-gray-300 text-xs">Type or speak</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowInputField(false)
                    setShowQuestionPrompt(false)
                  }}
                  className="p-1 hover:bg-white hover:bg-opacity-10 rounded-full transition-all"
                >
                  <X size={16} />
                </button>
              </div>
              
              {/* Input Field */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={userQuestion}
                  onChange={(e) => setUserQuestion(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendTextQuestion()}
                  placeholder="Type your question here..."
                  className="flex-1 bg-black bg-opacity-40 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-400 border border-purple-500 border-opacity-30 focus:outline-none focus:border-purple-400"
                  autoFocus
                />
                <button
                  onClick={startListening}
                  disabled={isListening}
                  className={`p-2.5 rounded-xl transition-all ${isListening ? 'bg-red-600 animate-pulse' : 'bg-purple-600 hover:bg-purple-700'}`}
                  title="Use voice"
                >
                  {isListening ? <MicOff size={20} /> : <Mic size={20} />}
                </button>
                <button
                  onClick={sendTextQuestion}
                  disabled={!userQuestion.trim()}
                  className="p-2.5 bg-green-600 hover:bg-green-700 rounded-xl transition-all disabled:opacity-50"
                  title="Send"
                >
                  <Send size={20} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Listening Indicator */}
      <AnimatePresence>
        {tourMode && isListening && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute left-80 bottom-6 z-20"
          >
            <div className="glass rounded-2xl p-4 flex items-center gap-3 border-2 border-red-400 border-opacity-50">
              <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center animate-pulse">
                <Mic size={20} className="text-white" />
              </div>
              <div>
                <p className="text-white font-bold text-sm">Listening...</p>
                <p className="text-red-300 text-xs">Speak your question now!</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Module Info Panel */}
      <AnimatePresence>
        {selectedModule && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-20 glass rounded-2xl p-6 max-w-2xl w-full mx-4"
          >
            <button
              onClick={() => setSelectedModule(null)}
              className="absolute top-4 right-4 p-2 hover:bg-white hover:bg-opacity-10 rounded-full transition-all"
            >
              <X size={20} />
            </button>
            
            <div className="flex flex-col md:flex-row gap-4">
              <div className="md:w-1/3">
                <img
                  src={selectedModule.image}
                  alt={selectedModule.name}
                  className="w-full h-48 object-cover rounded-lg"
                  onError={(e) => {
                    e.target.src = 'https://images-assets.nasa.gov/image/iss065e000001/iss065e000001~medium.jpg'
                  }}
                />
              </div>
              
              <div className="md:w-2/3">
                <h3 className="text-2xl font-bold mb-2">{selectedModule.name}</h3>
                <p className="text-gray-300 text-sm mb-3">{selectedModule.description}</p>
                
                <div className="bg-blue-900 bg-opacity-30 rounded-lg p-3 border border-blue-500 border-opacity-30">
                  <h4 className="text-sm font-semibold text-blue-300 mb-1">
                    Benefits to Earth:
                  </h4>
                  <p className="text-xs text-gray-300">{selectedModule.benefits}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Module List (Mobile) */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute bottom-6 left-6 z-20 md:hidden"
      >
        <div className="glass rounded-xl p-3">
          <p className="text-xs text-gray-400 mb-2">Quick Access:</p>
          <div className="flex flex-wrap gap-2">
            {modules.slice(0, 4).map((module) => (
              <button
                key={module.id}
                onClick={() => setSelectedModule(module)}
                className="text-xs px-3 py-1 bg-blue-600 bg-opacity-50 rounded-full hover:bg-opacity-70 transition-all"
              >
                {module.name.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default ISSTour
