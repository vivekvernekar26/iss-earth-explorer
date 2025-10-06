# ISS Explorer: Experience Space Like an Astronaut

![ISS Explorer](https://images-assets.nasa.gov/image/iss065e000001/iss065e000001~medium.jpg)

An interactive 3D web application celebrating the 25th Anniversary of the International Space Station, built for the 2025 NASA Space Apps Challenge.

## 🚀 Features

### 1. **ISS Tour Module**
- Interactive 3D walkthrough of the International Space Station
- Click on modules (Destiny Lab, Harmony Node, Columbus, Kibo, Cupola, etc.) to learn about their functions
- Educational content explaining how ISS research benefits life on Earth
- Smooth 3D navigation with auto-rotate and zoom controls

### 2. **Cupola View Module**
- Real-time ISS position tracking using "Where the ISS at" API
- 3D Earth visualization with live ISS location marker
- View Earth imagery from NASA EPIC and NASA Image Library APIs
- Date selector to see historical Earth views
- "Take Photo" feature to capture and download your view
- Live statistics: altitude, velocity, coordinates, and location

### 3. **Neutral Buoyancy Game**
- Physics-based simulation of NASA's underwater astronaut training
- Adjust weights to achieve neutral buoyancy
- Complete repair tasks while maintaining balance
- Real physics calculations (buoyancy, gravity, drag forces)
- Educational content about spacewalk preparation

## 🛠️ Technology Stack

- **Frontend Framework**: React 18 with Vite
- **3D Graphics**: React Three Fiber (Three.js)
- **3D Helpers**: @react-three/drei
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **HTTP Client**: Axios
- **Date Utilities**: date-fns

## 📡 APIs Used

1. **Where the ISS at API** - Real-time ISS orbital position
   - Endpoint: `https://api.wheretheiss.at/v1/satellites/25544`
   - No API key required

2. **NASA Image and Video Library API** - ISS and Earth imagery
   - Endpoint: `https://images-api.nasa.gov`
   - No API key required

3. **NASA EPIC API** - Earth Polychromatic Imaging Camera
   - Endpoint: `https://epic.gsfc.nasa.gov/api/natural`
   - No API key required

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm/yarn installed
- Modern web browser with WebGL support

### Installation

1. **Clone the repository**
```bash
cd Nasa
```

2. **Install dependencies**
```bash
npm install
```

3. **Create environment file** (optional)
```bash
cp .env.example .env
```

4. **Start development server**
```bash
npm run dev
```

5. **Open in browser**
```
http://localhost:5173
```

## 📦 Build for Production

```bash
npm run build
```

The optimized production build will be in the `dist/` directory.

## 🌐 Deployment

### Deploy to Vercel (Recommended)

1. **Install Vercel CLI**
```bash
npm install -g vercel
```

2. **Deploy**
```bash
vercel
```

Or connect your GitHub repository to Vercel for automatic deployments.

### Deploy to Netlify

1. **Build the project**
```bash
npm run build
```

2. **Deploy the `dist` folder** to Netlify via drag-and-drop or CLI

### Deploy to GitHub Pages

1. **Install gh-pages**
```bash
npm install -D gh-pages
```

2. **Add to package.json scripts**
```json
"deploy": "npm run build && gh-pages -d dist"
```

3. **Deploy**
```bash
npm run deploy
```

## 🎮 How to Use

### ISS Tour
1. Click "ISS Tour" from the home screen
2. Use mouse to rotate, zoom, and pan the 3D ISS model
3. Click on colored modules to learn about their functions
4. Read about how each module benefits life on Earth

### Cupola View
1. Click "Cupola View" from the home screen
2. View real-time ISS position and Earth from orbit
3. Select different dates to see historical Earth imagery
4. Click "Take Photo" to download your current view
5. Browse through NASA's Earth image gallery

### Neutral Buoyancy Game
1. Click "Neutral Buoyancy" from the home screen
2. Adjust weights using +5kg and -5kg buttons
3. Click "Start Training" to begin
4. Achieve neutral buoyancy (green zone) to complete the repair task
5. Try to complete the task as quickly as possible for a higher score

## 📚 Educational Content

The ISS has been continuously inhabited for 25 years, conducting research that benefits Earth in numerous ways:

- **Medical Research**: Cancer treatments, vaccine development, drug design
- **Earth Observation**: Climate monitoring, disaster response, urban planning
- **Materials Science**: Stronger alloys, advanced materials for prosthetics
- **Life Support**: Air and water recycling for remote communities
- **Technology**: Protective gear for firefighters and medical personnel

## 🎨 Design Philosophy

- **NASA-inspired dark theme** with blue accents
- **Responsive design** for desktop, tablet, and mobile
- **Smooth animations** and transitions using Framer Motion
- **Glass morphism UI** for modern, sleek appearance
- **Accessible** with clear labels and intuitive navigation
- **Performance optimized** for fast loading and smooth 3D rendering

## 🔧 Project Structure

```
Nasa/
├── public/              # Static assets
├── src/
│   ├── components/      # React components
│   │   ├── Home.jsx
│   │   ├── ISSTour.jsx
│   │   ├── ISSModel.jsx
│   │   ├── CupolaView.jsx
│   │   ├── EarthModel.jsx
│   │   ├── NeutralBuoyancyGame.jsx
│   │   └── StarField.jsx
│   ├── utils/          # Utility functions
│   │   ├── api.js      # API calls
│   │   └── helpers.js  # Helper functions
│   ├── App.jsx         # Main app component
│   ├── main.jsx        # Entry point
│   └── index.css       # Global styles
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## 🌟 Features Highlights

- ✅ Real-time ISS tracking with live position updates
- ✅ Interactive 3D ISS model with clickable modules
- ✅ Physics-based neutral buoyancy simulation
- ✅ NASA imagery integration from multiple APIs
- ✅ Responsive design for all devices
- ✅ Educational content about ISS benefits
- ✅ Smooth animations and transitions
- ✅ Screenshot/photo capture functionality
- ✅ Date-based historical Earth imagery
- ✅ Performance optimized for web delivery

## 🐛 Known Limitations

- 3D models are simplified geometric shapes (not actual ISS CAD models)
- Some NASA API endpoints may have rate limits
- Earth texture is procedurally generated (not actual satellite imagery texture)
- Mobile 3D performance may vary based on device capabilities

## 🚀 Future Enhancements

- [ ] Add actual ISS 3D models from NASA 3D Resources
- [ ] Implement VR support for immersive experience
- [ ] Add more mini-games (docking simulation, robotic arm control)
- [ ] Include astronaut interviews and video content
- [ ] Add multiplayer features for collaborative exploration
- [ ] Implement AR features for mobile devices
- [ ] Add more detailed physics in neutral buoyancy game
- [ ] Include ISS construction timeline visualization

## 📄 License

This project is built for the NASA Space Apps Challenge 2025. All NASA imagery and data are in the public domain.

## 🙏 Acknowledgments

- **NASA** for providing free APIs and imagery
- **Where the ISS at** for real-time ISS tracking
- **React Three Fiber** community for excellent 3D tools
- **NASA Space Apps Challenge** for the inspiration

## 👨‍💻 Development

Built with ❤️ for the NASA Space Apps Challenge 2025

### Performance Tips
- Use Chrome/Firefox for best WebGL performance
- Ensure hardware acceleration is enabled
- Close other tabs for optimal 3D rendering

### Browser Support
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 📞 Support

For issues or questions about this project, please open an issue on GitHub.

---

**Experience space like an astronaut. Explore the ISS. Inspire the future.** 🚀🌍✨
