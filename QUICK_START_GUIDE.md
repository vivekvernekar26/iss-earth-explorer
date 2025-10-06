# 🚀 NBL Game - Quick Start Guide

## ✅ Everything is Ready!

Your NBL game is fully configured with the **pool_5.glb** arena model.

---

## 🎮 Start Playing Now

### **1. Start Development Server**
```bash
cd /home/vivek/Music/Nasa
npm run dev
```

### **2. Open Browser**
- URL will be shown in terminal (usually `http://localhost:5173`)
- Navigate to the NBL Game section

### **3. Explore the Pool**
- **Left Click + Drag**: Rotate camera around pool
- **Right Click + Drag**: Pan camera position
- **Mouse Scroll**: Zoom in/out
- **Look for**:
  - RGB axes (orientation helper)
  - Green/blue grid (ground reference)
  - Your pool model
  - Astronaut character

### **4. Check Browser Console**
Press `F12` and look for:
```
🏊 Pool Arena Model Loaded!
🏊 Pool Arena Enhanced and Ready!
```

---

## 🎯 Current Setup

### **Pool Arena:**
- **Model**: `/models/pool_5.glb` (131 MB)
- **Position**: Center of scene `[0, 0, 0]`
- **Scale**: Original size `1`
- **Materials**: Enhanced (brighter, reflective)

### **Camera:**
- **Position**: `[0, 10, 25]` (elevated, pulled back)
- **FOV**: `75°` (wide view)
- **Controls**: OrbitControls enabled

### **Astronaut:**
- **Starting Position**: `[0, 0, 0]`
- **Model**: Enhanced with rim lighting
- **Scale**: `0.8` (slightly larger)

### **Environment:**
- Underwater fog (blue tint)
- Rising bubbles
- Light rays from above
- Professional lighting setup

---

## 🔧 Quick Adjustments

### **Pool Too Big?**
Edit `src/components/GameModels.jsx` line 57:
```javascript
scale={0.5}  // Make it smaller
```

### **Pool Too Low?**
Edit `src/components/GameModels.jsx` line 53:
```javascript
position={[0, 5, 0]}  // Raise it up
```

### **Camera Too Far?**
Edit `src/components/NeutralBuoyancyGame.jsx` line 1183:
```javascript
position: [0, 10, 15]  // Move closer
```

### **Pool Too Dark?**
Edit `src/components/GameModels.jsx` line 29:
```javascript
child.material.color.multiplyScalar(2.0)  // Much brighter
```

---

## 📊 What You'll See

```
┌─────────────────────────────────────┐
│                                     │
│         🎮 NBL GAME VIEW            │
│                                     │
│    ┌───────────────────────┐       │
│    │                       │       │
│    │   🏊 POOL ARENA      │       │
│    │                       │       │
│    │     🧑‍🚀 Astronaut    │       │
│    │                       │       │
│    │   💧 Bubbles Rising   │       │
│    │                       │       │
│    └───────────────────────┘       │
│                                     │
│   ← Drag to rotate                 │
│   → Scroll to zoom                 │
│                                     │
└─────────────────────────────────────┘
```

---

## ✨ Features Active

- ✅ Pool arena model (pool_5.glb)
- ✅ Enhanced astronaut model
- ✅ ISS training module
- ✅ Underwater atmosphere
- ✅ Rising bubbles
- ✅ Professional lighting
- ✅ Shadow system
- ✅ Mouse controls (OrbitControls)
- ✅ Debug helpers (axes, grid)
- ✅ Game mechanics (5 missions)
- ✅ Scoring system
- ✅ Oxygen management

---

## 🎯 Game Modes Available

1. **Buoyancy Training** - Achieve neutral buoyancy
2. **Hatch Entry** - Navigate to airlock
3. **Equipment Repair** - Fix wire connections
4. **Handrail Navigation** - Follow the path
5. **Lunar Surface** - Collect samples (bonus)

---

## 🐛 Troubleshooting

### **Pool Not Visible?**
1. Check console for loading messages
2. Wait 10-20 seconds (131MB model)
3. Try zooming out (scroll down)
4. Check model path is correct

### **Game Won't Start?**
```bash
# Install dependencies
npm install

# Clear cache
rm -rf node_modules/.vite
npm run dev
```

### **Performance Issues?**
- Large model (131MB) may take time to load
- First load is slower (caching helps)
- Check GPU acceleration in browser

### **Controls Not Working?**
- Make sure you clicked inside the 3D canvas
- Try refreshing the page
- Check browser console for errors

---

## 📝 Files Modified

1. `src/components/GameModels.jsx`
   - Pool arena component
   - Model path: pool_5.glb
   - Material enhancements

2. `src/components/NeutralBuoyancyGame.jsx`
   - Camera setup
   - OrbitControls
   - Debug helpers
   - Scene integration

---

## 🚀 Ready to Play!

Everything is configured and ready. Just run:

```bash
npm run dev
```

Then explore your pool arena with mouse controls! 🏊‍♂️✨

---

## 💡 Tips

- **Use OrbitControls** to find the best viewing angle
- **Check console** for loading confirmation
- **Adjust settings** using the guide above
- **Remove debug tools** once you're happy with the view
- **Test all 5 missions** to ensure pool works in each mode

**Have fun!** 🎮🚀
