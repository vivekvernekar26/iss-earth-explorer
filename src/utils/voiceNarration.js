// Voice Narration Service using Web Speech API and Groq AI

class SpeechRecognizer {
  constructor() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    this.recognition = SpeechRecognition ? new SpeechRecognition() : null
    this.isListening = false
    this.isStarting = false // Track if we're in the process of starting
    
    if (this.recognition) {
      this.recognition.continuous = false
      this.recognition.interimResults = false
      this.recognition.lang = 'en-US'
    }
  }

  stop() {
    if (this.recognition && (this.isListening || this.isStarting)) {
      try {
        this.recognition.abort()
        this.isListening = false
        this.isStarting = false
        console.log('🛑 Speech recognition stopped')
      } catch (e) {
        console.warn('Error stopping recognition:', e)
      }
    }
  }

  listen(options = {}) {
    if (!this.recognition) {
      console.error('Speech recognition not supported')
      if (options.onError) options.onError(new Error('Not supported'))
      return
    }

    // Stop any existing recognition first
    if (this.isListening || this.isStarting) {
      console.warn('⚠️ Recognition already running or starting, ignoring...')
      return // Don't retry, just ignore
    }

    this.isStarting = true // Mark as starting

    this.recognition.onstart = () => {
      this.isListening = true
      this.isStarting = false
      console.log('🎤 Speech recognition started')
      if (options.onStart) options.onStart()
    }

    this.recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript
      console.log('📝 Recognized:', transcript)
      if (options.onResult) options.onResult(transcript)
    }

    this.recognition.onerror = (event) => {
      this.isListening = false
      this.isStarting = false
      
      // Handle specific errors
      if (event.error === 'network') {
        console.warn('⚠️ Speech recognition network error - Check internet connection')
        console.log('💡 Tip: Type your question instead or check your connection')
      } else if (event.error === 'no-speech') {
        console.log('ℹ️ No speech detected - Try speaking again')
      } else if (event.error === 'aborted') {
        console.log('ℹ️ Speech recognition aborted (normal)')
        return // Don't call error callback for aborted
      } else if (event.error === 'not-allowed') {
        console.error('❌ Microphone permission denied')
      } else {
        console.error('❌ Speech recognition error:', event.error)
      }
      
      if (options.onError) options.onError(event.error)
    }

    this.recognition.onend = () => {
      this.isListening = false
      this.isStarting = false
      console.log('🛑 Speech recognition ended')
      if (options.onEnd) options.onEnd()
    }

    try {
      this.recognition.start()
    } catch (e) {
      console.error('❌ Failed to start recognition:', e)
      this.isListening = false
      this.isStarting = false
      if (options.onError) options.onError(e)
    }
  }
}

class VoiceNarrator {
  constructor() {
    this.synthesis = window.speechSynthesis
    this.currentUtterance = null
    this.isEnabled = true
    this.voice = null
    this.initVoice()
  }

  initVoice() {
    // Wait for voices to load
    const setVoice = () => {
      const voices = this.synthesis.getVoices()
      console.log('📢 Available voices:', voices.length, voices.map(v => v.name))
      
      // Prefer English voices with good quality
      this.voice = voices.find(v => v.lang.startsWith('en') && v.name.includes('Google')) ||
                   voices.find(v => v.lang.startsWith('en-US')) ||
                   voices.find(v => v.lang.startsWith('en')) ||
                   voices[0]
      
      if (this.voice) {
        console.log('✅ Voice selected:', this.voice.name, this.voice.lang)
      } else {
        console.warn('⚠️ No voice found, will use default')
      }
    }

    // Try to get voices immediately
    const voices = this.synthesis.getVoices()
    if (voices.length > 0) {
      setVoice()
    } else {
      console.log('⏳ Waiting for voices to load...')
      this.synthesis.onvoiceschanged = () => {
        console.log('✅ Voices loaded!')
        setVoice()
      }
    }
  }

  speak(text, options = {}) {
    if (!this.isEnabled || !text) {
      console.log('Voice disabled or no text:', { isEnabled: this.isEnabled, hasText: !!text })
      return
    }

    console.log('🔊 Starting speech:', text.substring(0, 50) + '...')

    // Ensure voices are loaded
    const voices = this.synthesis.getVoices()
    if (voices.length === 0) {
      console.warn('⚠️ No voices available yet, retrying in 100ms...')
      setTimeout(() => this.speak(text, options), 100)
      return
    }

    // Re-select voice if not set
    if (!this.voice && voices.length > 0) {
      this.voice = voices.find(v => v.lang.startsWith('en-US')) || voices[0]
      console.log('🔄 Voice re-selected:', this.voice?.name)
    }

    // Cancel any ongoing speech
    this.stop()

    const utterance = new SpeechSynthesisUtterance(text)
    
    // Configure voice parameters
    utterance.voice = this.voice
    utterance.rate = options.rate || 0.95 // Slightly slower for clarity
    utterance.pitch = options.pitch || 1.0
    utterance.volume = options.volume || 1.0
    utterance.lang = 'en-US'

    console.log('Voice being used:', this.voice?.name || 'browser default', 'Lang:', this.voice?.lang || 'en-US')

    // Event handlers
    utterance.onstart = () => {
      console.log('✅ Speech started')
      if (options.onStart) options.onStart()
    }

    utterance.onend = () => {
      console.log('✅ Speech ended')
      this.currentUtterance = null
      if (options.onEnd) options.onEnd()
    }

    utterance.onerror = (event) => {
      // Ignore 'interrupted' and 'canceled' errors (they're normal)
      if (event.error === 'interrupted' || event.error === 'canceled') {
        console.log('ℹ️ Speech interrupted (normal):', event.error)
        return
      }
      console.error('❌ Speech synthesis error:', event.error)
      this.currentUtterance = null
      if (options.onError) options.onError(event)
    }

    this.currentUtterance = utterance
    
    // Force speech synthesis to work
    if (this.synthesis.paused) {
      this.synthesis.resume()
    }
    
    this.synthesis.speak(utterance)
    console.log('Speech queued, synthesis state:', {
      speaking: this.synthesis.speaking,
      pending: this.synthesis.pending,
      paused: this.synthesis.paused
    })
  }

  stop() {
    if (this.synthesis.speaking) {
      this.synthesis.cancel()
    }
    this.currentUtterance = null
  }

  pause() {
    if (this.synthesis.speaking && !this.synthesis.paused) {
      this.synthesis.pause()
    }
  }

  resume() {
    if (this.synthesis.paused) {
      this.synthesis.resume()
    }
  }

  toggle() {
    this.isEnabled = !this.isEnabled
    if (!this.isEnabled) {
      this.stop()
    }
    return this.isEnabled
  }

  isSpeaking() {
    return this.synthesis.speaking
  }

  isPaused() {
    return this.synthesis.paused
  }
}

// Groq AI Integration for enhanced narration
export const generateEnhancedNarration = async (tourStop) => {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY
  
  if (!apiKey || apiKey === 'your_groq_api_key_here') {
    // Return default narration if no API key
    return tourStop.narration
  }

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: 'You are an enthusiastic astronaut tour guide on the International Space Station. Provide engaging, educational, and conversational narration for ISS modules. Keep responses under 100 words, use simple language, and make it exciting for all ages.'
          },
          {
            role: 'user',
            content: `Create a brief tour guide narration for: ${tourStop.title}. Context: ${tourStop.description}. Make it engaging and mention the Earth benefits: ${tourStop.benefits}`
          }
        ],
        temperature: 0.8,
        max_tokens: 200,
      })
    })

    if (!response.ok) {
      throw new Error('Groq API request failed')
    }

    const data = await response.json()
    return data.choices[0]?.message?.content || tourStop.narration
  } catch (error) {
    console.error('Error generating AI narration:', error)
    return tourStop.narration // Fallback to default
  }
}

// Conversational AI with Groq - Talk to the tour guide
export const askTourGuide = async (question, currentTourStop, conversationHistory = []) => {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY
  
  console.log('🤖 Groq API Key present:', !!apiKey, apiKey?.substring(0, 10) + '...')
  
  if (!apiKey || apiKey === 'your_groq_api_key_here') {
    console.warn('⚠️ No Groq API key configured')
    return "I'd love to chat, but I need an API key to answer your questions. For now, I can tell you about this module!"
  }

  console.log('🤖 Asking Groq AI:', question)

  try {
    const messages = [
      {
        role: 'system',
        content: `You are an enthusiastic astronaut tour guide on the International Space Station. You're currently showing visitors the ${currentTourStop?.title || 'ISS'}. 
        
Context about current location: ${currentTourStop?.description || 'The International Space Station'}

Your personality:
- Friendly, enthusiastic, and knowledgeable
- Use simple language suitable for all ages
- Keep responses under 80 words
- Include interesting facts and personal anecdotes
- Relate everything back to benefits for Earth when relevant
- Be conversational and engaging

Answer questions about the ISS, space, astronaut life, and the current module you're showing.`
      },
      ...conversationHistory,
      {
        role: 'user',
        content: question
      }
    ]

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: messages,
        temperature: 0.9,
        max_tokens: 150,
      })
    })

    if (!response.ok) {
      throw new Error('Groq API request failed')
    }

    const data = await response.json()
    const aiResponse = data.choices[0]?.message?.content || "Sorry, I didn't catch that. Could you ask again?"
    console.log('✅ Groq AI Response:', aiResponse)
    return aiResponse
  } catch (error) {
    console.error('❌ Error asking tour guide:', error)
    return "I'm having trouble hearing you right now. Let me tell you more about this amazing module instead!"
  }
}

// Create singleton instances
export const voiceNarrator = new VoiceNarrator()
export const speechRecognizer = new SpeechRecognizer()

// Helper function to speak tour stop narration
export const speakTourNarration = (tourStop, options = {}) => {
  const text = tourStop.narration || tourStop.description
  voiceNarrator.speak(text, options)
}

export default voiceNarrator
