# Quick Start Guide - ISS Explorer

## 🚀 Get Started in 3 Steps

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Start Development Server
```bash
npm run dev
```

### Step 3: Open in Browser
Navigate to: **http://localhost:5173**

---

## 📋 What You'll See

### Home Screen
Three interactive modules:
1. **ISS Tour** - 3D walkthrough with guided tour
2. **Cupola View** - Real-time Earth observation
3. **Neutral Buoyancy** - Astronaut training game

---

## 🎮 Using the ISS Tour

### Option 1: Guided Tour (Recommended for First Visit)
1. Click **"ISS Tour"** from home
2. Click **"Start Guided Tour"** (top right)
3. Sit back and enjoy 11 automated stops
4. Use ⏮️ ⏸️ ⏭️ controls to navigate
5. Read educational content at each stop

### Option 2: Free Exploration
1. Click **"ISS Tour"** from home
2. Drag to rotate, scroll to zoom
3. Click colored modules for information
4. Explore at your own pace

---

## 🌍 Using Cupola View

1. Click **"Cupola View"** from home
2. View real-time ISS position
3. See Earth from orbit
4. Select different dates
5. Click **"Take Photo"** to download

---

## 🏊 Using Neutral Buoyancy Game

1. Click **"Neutral Buoyancy"** from home
2. Adjust weights with +5kg / -5kg buttons
3. Click **"Start Training"**
4. Achieve neutral buoyancy (green zone)
5. Complete the repair task

---

## 🎨 Optional: Add Real ISS 3D Model

### Quick Method:
1. Download ISS model from: https://sketchfab.com/3d-models/iss-9a5d976bcbf84f9eaa59134f49c5f7b5
2. Create folder: `public/models/iss/`
3. Extract and copy `scene.gltf` and `scene.bin` to that folder
4. Restart the app

**Note:** The app works perfectly without a real model using geometric fallback.

---

## 🛠️ Troubleshooting

### Port Already in Use
```bash
npm run dev -- --port 3000
```

### Dependencies Not Installing
```bash
rm -rf node_modules package-lock.json
npm install
```

### 3D Not Rendering
- Enable WebGL in browser settings
- Try Chrome or Firefox
- Update graphics drivers

---

## 📱 Browser Support

✅ **Best Experience:**
- Chrome 90+
- Firefox 88+
- Edge 90+

⚠️ **Limited Support:**
- Safari 14+ (some WebGL limitations)

---

## 🚀 Deploy to Vercel

### Method 1: CLI
```bash
npm install -g vercel
vercel
```

### Method 2: GitHub
1. Push code to GitHub
2. Go to vercel.com
3. Import repository
4. Deploy automatically

---

## 📚 Documentation

- **README.md** - Full project documentation
- **MODEL_SETUP.md** - 3D model integration guide
- **TOUR_GUIDE.md** - Complete tour feature guide
- **DEPLOYMENT.md** - Deployment instructions
- **SETUP.md** - Detailed setup guide

---

## 🎯 Key Features

✨ **Interactive 3D ISS Tour**
- 11 guided tour stops
- Smooth camera animations
- Educational content at each stop
- Free exploration mode

🌍 **Real-time ISS Tracking**
- Live position updates
- Earth visualization
- Historical imagery
- Photo capture

🏊 **Physics-based Training Game**
- Realistic buoyancy simulation
- Task completion mechanics
- Educational content

---

## 💡 Tips

1. **Start with the guided tour** to learn about the ISS
2. **Use Cupola View** to see where ISS is right now
3. **Try the game** to understand astronaut training
4. **Take screenshots** to share your experience

---

## 🆘 Need Help?

- Check browser console (F12) for errors
- Review documentation files
- Ensure all dependencies installed
- Verify WebGL support at: https://get.webgl.org

---

## 🎉 You're Ready!

Run `npm install && npm run dev` and start exploring! 🚀

**Built for NASA Space Apps Challenge 2025**
*Celebrating 25 Years of the International Space Station*
