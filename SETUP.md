# Setup Instructions - ISS Explorer

## Quick Setup (5 minutes)

### Step 1: Install Dependencies
```bash
npm install
```

This will install:
- React 18 and React DOM
- React Three Fiber and Drei (3D graphics)
- Three.js (3D library)
- Framer Motion (animations)
- Tailwind CSS (styling)
- Axios (API calls)
- Lucide React (icons)
- Vite (build tool)

### Step 2: Start Development Server
```bash
npm run dev
```

The app will be available at: `http://localhost:5173`

### Step 3: Open in Browser
Open your browser and navigate to `http://localhost:5173`

You should see the ISS Explorer home page with three module options.

## Detailed Setup

### Prerequisites
- **Node.js**: Version 16 or higher
- **npm**: Version 7 or higher (comes with Node.js)
- **Modern Browser**: Chrome 90+, Firefox 88+, Safari 14+, or Edge 90+
- **WebGL Support**: Required for 3D graphics

### Check Your Setup
```bash
# Check Node.js version
node --version
# Should show v16.0.0 or higher

# Check npm version
npm --version
# Should show 7.0.0 or higher
```

### Installation Steps

1. **Navigate to project directory**
```bash
cd /home/vivek/Music/Nasa
```

2. **Install all dependencies**
```bash
npm install
```

Expected output:
```
added 200+ packages in 30s
```

3. **Verify installation**
```bash
npm list --depth=0
```

Should show all main dependencies installed.

4. **Start development server**
```bash
npm run dev
```

Expected output:
```
VITE v5.0.8  ready in 500 ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

## Project Structure

```
Nasa/
├── public/                 # Static files
│   └── iss-icon.svg       # Favicon
├── src/
│   ├── components/        # React components
│   │   ├── Home.jsx       # Landing page
│   │   ├── ISSTour.jsx    # ISS 3D tour module
│   │   ├── ISSModel.jsx   # 3D ISS model
│   │   ├── CupolaView.jsx # Earth view module
│   │   ├── EarthModel.jsx # 3D Earth model
│   │   ├── NeutralBuoyancyGame.jsx # Training game
│   │   └── StarField.jsx  # Background stars
│   ├── utils/
│   │   ├── api.js         # API integration
│   │   └── helpers.js     # Helper functions
│   ├── App.jsx            # Main app component
│   ├── main.jsx           # Entry point
│   └── index.css          # Global styles
├── index.html             # HTML template
├── package.json           # Dependencies
├── vite.config.js         # Vite configuration
├── tailwind.config.js     # Tailwind configuration
├── postcss.config.js      # PostCSS configuration
├── .eslintrc.cjs          # ESLint configuration
├── .gitignore             # Git ignore rules
├── .env.example           # Environment variables template
├── vercel.json            # Vercel deployment config
├── README.md              # Main documentation
├── DEPLOYMENT.md          # Deployment guide
└── SETUP.md               # This file
```

## Available Scripts

### Development
```bash
npm run dev
# Starts development server with hot reload
# Access at http://localhost:5173
```

### Build
```bash
npm run build
# Creates optimized production build in dist/
```

### Preview
```bash
npm run preview
# Preview production build locally
# Access at http://localhost:4173
```

### Lint
```bash
npm run lint
# Check code for errors and style issues
```

## Environment Variables (Optional)

The app works without environment variables, but you can customize API endpoints:

1. Copy the example file:
```bash
cp .env.example .env
```

2. Edit `.env`:
```bash
VITE_NASA_API_KEY=DEMO_KEY
VITE_ISS_API_URL=https://api.wheretheiss.at/v1/satellites/25544
VITE_NASA_IMAGE_API_URL=https://images-api.nasa.gov
VITE_NASA_EPIC_API_URL=https://epic.gsfc.nasa.gov/api
```

**Note**: All NASA APIs used are public and don't require API keys.

## Testing the Application

### 1. Home Page
- Should see animated starfield background
- Three module cards should be visible
- Hover effects should work
- Click any card to navigate

### 2. ISS Tour Module
- 3D ISS model should load
- Mouse controls should work:
  - Left-click drag: Rotate
  - Right-click drag: Pan
  - Scroll: Zoom
- Click colored modules to see info panels
- Auto-rotate should be active

### 3. Cupola View Module
- 3D Earth should render
- Real-time ISS position should load
- Stats panel should show live data
- Date picker should work
- Image gallery should load
- "Take Photo" should download image

### 4. Neutral Buoyancy Game
- Canvas should render with water background
- Weight adjustment buttons should work
- Physics simulation should be active
- Task progress should update when neutral
- Game completion should show score

## Troubleshooting

### Port Already in Use
```bash
# Kill process on port 5173
npx kill-port 5173

# Or use a different port
npm run dev -- --port 3000
```

### Module Not Found Errors
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### 3D Models Not Rendering
- Check if WebGL is enabled in your browser
- Try Chrome or Firefox (best WebGL support)
- Update your graphics drivers
- Check browser console for errors

### Slow Performance
- Close other browser tabs
- Disable browser extensions
- Use production build: `npm run build && npm run preview`
- Check if hardware acceleration is enabled

### API Errors
- Check internet connection
- NASA APIs are public (no auth needed)
- If rate limited, wait a few minutes
- Check browser console for specific errors

### Build Errors
```bash
# Clear Vite cache
rm -rf node_modules/.vite

# Reinstall dependencies
npm install

# Try building again
npm run build
```

## Browser Compatibility

### Recommended Browsers:
- ✅ Chrome 90+ (Best performance)
- ✅ Firefox 88+ (Good performance)
- ✅ Edge 90+ (Good performance)
- ⚠️ Safari 14+ (Limited WebGL features)

### Required Features:
- WebGL 2.0
- ES6+ JavaScript
- CSS Grid and Flexbox
- Fetch API

### Check WebGL Support:
Visit: https://get.webgl.org/

## Development Tips

### Hot Module Replacement (HMR)
Vite provides instant HMR. Changes to components will update without full page reload.

### React DevTools
Install React DevTools browser extension for debugging:
- Chrome: https://chrome.google.com/webstore
- Firefox: https://addons.mozilla.org/firefox

### Performance Monitoring
Open browser DevTools → Performance tab to profile 3D rendering.

### Network Throttling
Test API calls with slow network:
DevTools → Network → Throttling → Slow 3G

## Next Steps

1. ✅ Setup complete
2. 🎮 Test all three modules
3. 🎨 Customize if needed
4. 🚀 Deploy to Vercel (see DEPLOYMENT.md)
5. 🌟 Share your ISS Explorer!

## Getting Help

### Documentation:
- React: https://react.dev
- React Three Fiber: https://docs.pmnd.rs/react-three-fiber
- Tailwind CSS: https://tailwindcss.com/docs
- Vite: https://vitejs.dev

### NASA APIs:
- ISS Position: https://wheretheiss.at/w/developer
- NASA Images: https://images.nasa.gov/docs/images.nasa.gov_api_docs.pdf
- EPIC: https://epic.gsfc.nasa.gov/about/api

## Common Issues and Solutions

| Issue | Solution |
|-------|----------|
| npm install fails | Update Node.js to v16+ |
| 3D not rendering | Enable WebGL in browser settings |
| APIs not working | Check internet connection |
| Slow performance | Use production build |
| Port in use | Change port or kill process |

---

**Setup complete! Start exploring the ISS!** 🚀🌍✨
