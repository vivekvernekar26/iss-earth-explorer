import { motion } from 'framer-motion';
import { Home, MapPin, Camera, Play, Eye, Target } from 'lucide-react';
import AuthButton from './AuthButton';

const Header = ({ currentModule, onNavigate }) => {
  const navItems = [
    { id: 'home', label: 'Home', icon: <Home size={18} /> },
    { id: 'tour', label: 'ISS Tour', icon: <MapPin size={18} /> },
    { id: 'cupola', label: 'Cupola View', icon: <Eye size={18} /> },
    { id: 'game', label: 'Spacewalk Game', icon: <Target size={18} /> }
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-space-darker/80 backdrop-blur-md border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo and Project Name */}
          <motion.div 
            className="flex items-center space-x-2 cursor-pointer"
            onClick={() => onNavigate('home')}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="bg-gradient-to-r from-blue-500 to-cyan-400 p-2 rounded-lg">
              <Camera className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                ISS: Earth Explorer
              </h1>
              <p className="text-xs text-gray-400">NASA International Space Station</p>
            </div>
          </motion.div>

          {/* Navigation */}
          <div className="flex items-center space-x-4">
            <nav className="hidden md:flex items-center space-x-1">
              {navItems.map((item) => (
                <motion.button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    currentModule === item.id
                      ? 'bg-blue-600/20 text-blue-400'
                      : 'text-gray-300 hover:bg-gray-800/50 hover:text-white'
                  }`}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <span className="mr-2">{item.icon}</span>
                  {item.label}
                </motion.button>
              ))}
            </nav>
            
            {/* Auth Button */}
            <AuthButton />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
