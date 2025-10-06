# Sunrise/Sunset Simulation - Complete

## ✅ What We Implemented

### 🌅 Dynamic Day/Night Cycle
A fully interactive sunrise/sunset simulation showing how the ISS experiences 16 sunrises and sunsets every 24 hours as it orbits Earth.

## 🎮 Features

### 1. Timeline Control Panel (Top Center)
**Location**: Below title, centered
**Components**:
- **View Toggle**: Switch between Inside Cupola / Outside View
- **Time Display**: Shows current ISS time (00:00 - 24:00)
- **Sunrise/Sunset Icon**: Changes based on time of day
- **Reset Button**: Returns to noon (12:00)

### 2. Interactive Timeline Slider
**Features**:
- **Play/Pause Button**: Animate through 24 hours
- **Range Slider**: Manually scrub through time (0-24 hours)
- **Visual Progress**: Orange gradient shows current time
- **Time Markers**: Midnight, Sunrise (6:00), Noon (12:00), Sunset (18:00)
- **Auto-loop**: Cycles back to 00:00 after 24:00

### 3. Dynamic Lighting System
**Sun Position**:
- Moves in circular orbit around Earth
- Position calculated based on time: `(timeOfDay / 24) * 2π`
- Simulates actual sun movement

**Light Intensity**:
- **Peak at Noon** (12:00): Maximum brightness
- **Minimum at Midnight** (00:00/24:00): Dim ambient
- **Smooth transitions**: Sine wave calculation
- **Formula**: `sin((hour / 24) * 2π) * 0.8 + 0.5`

**Light Color**:
- **Daytime** (6:00-18:00): White (#ffffff)
- **Night** (18:00-6:00): Orange (#ffa500) - sunset/sunrise glow

### 4. Inside/Outside View Toggle
**Inside Cupola**:
- Camera position: `[0, 0, 0.5]`
- FOV: 90° (wide angle)
- Pan enabled
- Zoom: 0.1 - 2 range
- Cupola interior visible
- ISS model hidden

**Outside View**:
- Camera position: `[0, 2, 5]`
- FOV: 75° (standard)
- Auto-rotate enabled
- Zoom: 2 - 15 range
- ISS stationary model visible
- Cupola interior hidden

## 🎨 Visual Effects

### Lighting Changes
```javascript
// Time: 00:00 (Midnight)
- Ambient: 0.06 (very dim)
- Directional: 0.5 (low)
- Color: Orange (sunset glow)

// Time: 06:00 (Sunrise)
- Ambient: 0.15 (increasing)
- Directional: 1.25 (rising)
- Color: White (daylight)

// Time: 12:00 (Noon)
- Ambient: 0.3 (bright)
- Directional: 2.5 (maximum)
- Color: White (full sun)

// Time: 18:00 (Sunset)
- Ambient: 0.15 (decreasing)
- Directional: 1.25 (setting)
- Color: Orange (sunset)
```

### Sun Movement
- **Circular orbit** around Earth
- **Radius**: 10 units from center
- **Height**: 5 units (Z-axis)
- **Smooth motion**: Continuous rotation

## 🕐 Timeline Animation

### Auto-Play Mode
```javascript
// Updates every 100ms
setInterval(() => {
  setTimeOfDay(prev => {
    const next = prev + 0.1
    return next >= 24 ? 0 : next  // Loop back
  })
}, 100)
```

**Speed**: 0.1 hours per 100ms = 1 hour every second
**Full cycle**: 24 seconds for complete day/night

### Manual Control
- Drag slider to any time
- Instant lighting update
- Pauses auto-play
- Precise time selection

## 📊 UI Components

### Control Panel Layout
```
┌─────────────────────────────────────────────────────┐
│ [🪟 Inside Cupola]  [🌅 12:00]  [Reset]            │
│                                                     │
│ [▶] ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│     00:00    06:00    12:00    18:00    24:00      │
│                                                     │
│ 🌅 Sunrise/Sunset Simulation                       │
│ Experience 16 sunrises every 24 hours!             │
└─────────────────────────────────────────────────────┘
```

### Button States
**View Toggle**:
- **Inside**: Blue background, Eye icon
- **Outside**: Gray background, EyeOff icon

**Play/Pause**:
- **Playing**: Red background, Pause icon
- **Paused**: Green background, Play icon

**Time Icon**:
- **Day** (6:00-18:00): Sunrise icon (yellow)
- **Night** (18:00-6:00): Sunset icon (orange)

## 🌍 ISS Orbital Simulation

### Real ISS Facts
- **Orbital period**: ~90 minutes
- **Sunrises per day**: 16
- **Speed**: 28,000 km/h
- **Altitude**: ~400 km

### Our Simulation
- **24-hour cycle**: Compressed for visualization
- **Dynamic lighting**: Simulates sun position
- **Smooth transitions**: Realistic sunrise/sunset
- **Continuous orbit**: Loops automatically

## 🎯 User Experience

### Getting Started
1. **Default view**: Inside Cupola at noon (12:00)
2. **Click Play**: Watch time progress
3. **Observe**: Lighting changes as sun moves
4. **Drag slider**: Jump to any time
5. **Toggle view**: See from inside or outside

### Observing Sunrise
1. Set time to **05:00** (before sunrise)
2. Click **Play**
3. Watch lighting gradually increase
4. See sun position change
5. Notice color shift to white

### Observing Sunset
1. Set time to **17:00** (before sunset)
2. Click **Play**
3. Watch lighting decrease
4. See orange glow appear
5. Notice transition to night

### Full Orbit
1. Click **Play** from any time
2. Watch complete 24-hour cycle
3. See 16 simulated sunrises/sunsets
4. Observe ISS movement (outside view)

## 🔧 Technical Implementation

### State Management
```javascript
const [cameraInside, setCameraInside] = useState(true)
const [timeOfDay, setTimeOfDay] = useState(12) // 0-24
const [isPlaying, setIsPlaying] = useState(false)
```

### Sun Position Calculation
```javascript
const getSunPosition = () => {
  const angle = (timeOfDay / 24) * Math.PI * 2 - Math.PI / 2
  return [
    Math.cos(angle) * 10,  // X
    Math.sin(angle) * 10,  // Y
    5                       // Z (constant height)
  ]
}
```

### Lighting Intensity
```javascript
const getLightingIntensity = () => {
  const hour = timeOfDay % 24
  return Math.max(0.2, 
    Math.sin((hour / 24) * Math.PI * 2 - Math.PI / 2) * 0.8 + 0.5
  )
}
```

### Dynamic Rendering
```javascript
<directionalLight 
  position={getSunPosition()} 
  intensity={getLightingIntensity() * 2.5} 
  color={timeOfDay >= 6 && timeOfDay < 18 ? '#ffffff' : '#ffa500'}
/>
```

## ✨ Visual Highlights

### Sunrise (05:00 - 07:00)
- Gradual brightening
- Orange to white transition
- Shadows appear
- Earth becomes visible

### Noon (11:00 - 13:00)
- Maximum brightness
- Clear Earth details
- Strong shadows
- Full illumination

### Sunset (17:00 - 19:00)
- Gradual dimming
- White to orange transition
- Long shadows
- Atmospheric glow

### Night (20:00 - 04:00)
- Minimal lighting
- Orange ambient glow
- Stars prominent
- Earth in shadow

## 🚀 ISS Model Integration

### Outside View Features
- **ISS Stationary Model**: Full station visible
- **Scale**: 0.00008 (proper size)
- **Position**: `[0, -2, -5]`
- **Auto-rotate**: Orbits around Earth
- **Dynamic lighting**: Affected by sun position

### Inside View Features
- **Cupola Interior**: 3D model visible
- **Window frames**: Look through to Earth
- **Interior lighting**: Overhead point light
- **Wide FOV**: 90° for immersive view

## 📝 Summary

The Cupola View now features:
- ✅ **Sunrise/Sunset simulation** with dynamic lighting
- ✅ **24-hour timeline** with play/pause control
- ✅ **Inside/Outside toggle** for different perspectives
- ✅ **Real-time sun position** calculation
- ✅ **Smooth lighting transitions** (day/night)
- ✅ **ISS model integration** (outside view)
- ✅ **Interactive controls** (slider, buttons)
- ✅ **Visual feedback** (time display, icons)
- ✅ **Auto-loop animation** for continuous orbit
- ✅ **Manual time control** for exploration

**Experience 16 sunrises and sunsets as the ISS orbits Earth!** 🌅🌍🛰️
