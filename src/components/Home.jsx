import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Rocket, Globe, Waves, Info, MapPin, Users, Clock, Satellite, TrendingUp, Eye, Zap, Award } from 'lucide-react'
import { getISSPosition } from '../utils/api'

const Home = ({ onNavigate }) => {
  const [issData, setIssData] = useState(null)
  const [currentTime, setCurrentTime] = useState(new Date())
  useEffect(() => {
    const fetchISSData = async () => {
      const data = await getISSPosition()
      setIssData(data)
    }
    fetchISSData()
    const interval = setInterval(fetchISSData, 5000)
    
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    
    return () => {
      clearInterval(interval)
      clearInterval(timeInterval)
    }
  }, [])

  const modules = [
    {
      id: 'tour',
      title: 'ISS Tour',
      description: 'Explore the International Space Station in 3D',
      icon: Rocket,
      color: 'from-blue-600 to-blue-800',
      badge: 'Interactive'
    },
    {
      id: 'cupola',
      title: 'Cupola View',
      description: 'Experience Earth from the ISS observatory',
      icon: Globe,
      color: 'from-green-600 to-blue-600',
      badge: 'Live Data'
    },
    {
      id: 'game',
      title: 'Spacewalk Training',
      description: 'Train like an astronaut underwater',
      icon: Waves,
      color: 'from-cyan-600 to-blue-700',
      badge: 'Game'
    },
  ]

  const stats = [
    { label: 'Altitude', value: '~420 km', icon: TrendingUp },
    { label: 'Speed', value: '27,600 km/h', icon: Zap },
    { label: 'Crew Members', value: '7', icon: Users },
    { label: 'Orbits/Day', value: '16', icon: Satellite },
  ]

  const features = [
    { icon: Eye, title: 'Real-Time Tracking', desc: 'Live ISS position updates' },
    { icon: Globe, title: '3D Earth View', desc: 'Interactive globe with ISS orbit' },
    { icon: Rocket, title: 'Virtual Tour', desc: 'Explore ISS modules in 3D' },
    { icon: Award, title: 'NASA Data', desc: 'Official NASA APIs & imagery' },
  ]

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      {/* Hero Section */}
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="text-center mb-8 max-w-5xl"
      >
        <motion.div
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1, repeat: Infinity, repeatType: "reverse" }}
          className="inline-block mb-4"
        >
          <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-4 rounded-2xl">
            <Satellite size={48} className="text-white" />
          </div>
        </motion.div>
        
        <h1 className="text-5xl md:text-7xl font-bold mb-4 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
          ISS: Earth Explorer
        </h1>
        <p className="text-xl md:text-2xl text-gray-300 mb-3">
          Experience Space Like an Astronaut
        </p>
        <p className="text-sm md:text-base text-gray-400 max-w-2xl mx-auto mb-6">
          Celebrating 25 Years of Continuous Human Presence in Space
        </p>
        
        {/* Live ISS Status */}
        {issData && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 glass rounded-full px-6 py-3 mb-4"
          >
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-semibold text-gray-300">
              ISS Live: {issData.latitude.toFixed(2)}°, {issData.longitude.toFixed(2)}°
            </span>
            <Clock size={16} className="text-blue-400 ml-2" />
            <span className="text-sm text-gray-400">{currentTime.toLocaleTimeString()}</span>
          </motion.div>
        )}
      </motion.div>

      {/* ISS Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl w-full mb-12"
      >
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 + index * 0.1 }}
            className="glass rounded-xl p-4 text-center hover:bg-white hover:bg-opacity-10 transition-all"
          >
            <stat.icon className="mx-auto mb-2 text-blue-400" size={24} />
            <p className="text-2xl font-bold text-white mb-1">{stat.value}</p>
            <p className="text-xs text-gray-400">{stat.label}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* Module Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl w-full mb-12">
        {modules.map((module, index) => (
          <motion.div
            key={module.id}
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 + index * 0.2 }}
            whileHover={{ scale: 1.05, y: -10 }}
            className="cursor-pointer relative group"
            onClick={() => onNavigate(module.id)}
          >
            <div className={`glass rounded-2xl p-6 h-full bg-gradient-to-br ${module.color} bg-opacity-10 hover:bg-opacity-20 transition-all duration-300 border border-transparent group-hover:border-blue-500/50`}>
              {/* Badge */}
              <div className="absolute top-4 right-4">
                <span className="px-3 py-1 bg-blue-500/30 rounded-full text-xs font-semibold text-blue-300">
                  {module.badge}
                </span>
              </div>
              
              <div className="flex flex-col items-center text-center">
                <div className="mb-4 p-4 rounded-full bg-white bg-opacity-10 group-hover:bg-opacity-20 transition-all">
                  <module.icon size={48} className="text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-2">{module.title}</h3>
                <p className="text-gray-300 mb-4">{module.description}</p>
                <div className="mt-auto">
                  <span className="text-blue-400 text-sm font-semibold group-hover:text-blue-300 transition-colors">
                    Explore →
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Features Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 max-w-6xl w-full mb-12"
      >
        {features.map((feature, index) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.1 + index * 0.1 }}
            className="glass rounded-xl p-4 hover:bg-white hover:bg-opacity-5 transition-all"
          >
            <feature.icon className="text-blue-400 mb-3" size={32} />
            <h4 className="font-semibold text-white mb-1">{feature.title}</h4>
            <p className="text-sm text-gray-400">{feature.desc}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* Info Section */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 1.5 }}
        className="glass rounded-xl p-8 max-w-6xl w-full mb-8"
      >
        <div className="grid md:grid-cols-2 gap-8">
          <div className="flex items-start gap-4">
            <Info className="text-blue-400 flex-shrink-0 mt-1" size={28} />
            <div>
              <h3 className="text-xl font-bold mb-3 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                About This Experience
              </h3>
              <p className="text-gray-300 text-sm leading-relaxed mb-4">
                The International Space Station has been continuously inhabited for 25 years, 
                serving as a laboratory for groundbreaking research that benefits life on Earth.
              </p>
              <ul className="space-y-2 text-sm text-gray-400">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                  Medical breakthroughs & drug development
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
                  Climate & Earth observation
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-pink-400 rounded-full"></div>
                  Technology innovation & testing
                </li>
              </ul>
            </div>
          </div>
          
          <div className="flex items-start gap-4">
            <Rocket className="text-purple-400 flex-shrink-0 mt-1" size={28} />
            <div>
              <h3 className="text-xl font-bold mb-3 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Mission Highlights
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white bg-opacity-5 rounded-lg p-3">
                  <p className="text-2xl font-bold text-white">25+</p>
                  <p className="text-xs text-gray-400">Years in Orbit</p>
                </div>
                <div className="bg-white bg-opacity-5 rounded-lg p-3">
                  <p className="text-2xl font-bold text-white">270+</p>
                  <p className="text-xs text-gray-400">Astronauts Hosted</p>
                </div>
                <div className="bg-white bg-opacity-5 rounded-lg p-3">
                  <p className="text-2xl font-bold text-white">3,000+</p>
                  <p className="text-xs text-gray-400">Experiments</p>
                </div>
                <div className="bg-white bg-opacity-5 rounded-lg p-3">
                  <p className="text-2xl font-bold text-white">109m</p>
                  <p className="text-xs text-gray-400">Length (ft)</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 1.7 }}
        className="mt-8 text-center"
      >
        <div className="glass rounded-xl px-8 py-4 inline-block">
          <p className="text-gray-400 text-sm mb-1">Built for NASA Space Apps Challenge 2025</p>
          <div className="flex items-center justify-center gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <Satellite size={12} />
              NASA APIs
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Globe size={12} />
              Real-Time Data
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Rocket size={12} />
              3D Models
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default Home
