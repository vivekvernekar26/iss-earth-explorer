# ISS Interactive Tour Guide

## Overview

The ISS Explorer now features a fully interactive guided tour system with:
- **11 tour stops** covering all major ISS modules
- **Smooth camera animations** between stops
- **Educational content** at each location
- **Real-time benefits** explaining how ISS research helps Earth
- **Manual and guided modes** for flexible exploration

## Tour Features

### 1. Guided Tour Mode
Click **"Start Guided Tour"** to begin an automated journey through the ISS:
- Camera automatically moves to each module
- Educational information displays for each stop
- Pause/resume functionality
- Skip forward/backward between stops
- Progress tracker (e.g., "3 / 11")

### 2. Free Exploration Mode
Default mode when you enter ISS Tour:
- Click and drag to rotate the view
- Scroll to zoom in/out
- Right-click drag to pan
- Click on colored modules for information
- Auto-rotation when idle

### 3. Tour Stops

The guided tour includes these 11 stops:

1. **ISS Overview** - Introduction to the station
2. **Solar Arrays** - Power generation systems
3. **Destiny Laboratory** - U.S. research module
4. **Cupola** - Earth observation window
5. **Kibo Laboratory** - Japanese experiment module
6. **Columbus Laboratory** - European research facility
7. **Harmony Node** - Connection hub
8. **Tranquility Node** - Life support systems
9. **Quest Airlock** - Spacewalk gateway
10. **Canadarm2** - Robotic arm
11. **Complete Assembly** - Full station view

## How to Use

### Starting the Tour

1. Navigate to **ISS Tour** from the home screen
2. Click **"Start Guided Tour"** button (top right)
3. The camera will smoothly animate to the first stop
4. Read the information panel at the bottom

### Tour Controls

**Navigation:**
- ⏮️ **Previous** - Go to previous stop
- ⏸️ **Pause** - Pause the tour
- ▶️ **Play** - Resume the tour
- ⏭️ **Next** - Go to next stop
- ❌ **Exit Tour** - Return to free exploration

**Information Panel:**
- **Title** - Name of the current module/area
- **Description** - Detailed information about the module
- **Benefits to Earth** - How this research helps humanity
- **Progress** - Current stop number (e.g., "Stop 3 of 11")

### Free Exploration

When not in tour mode:
- **Left-click + drag** - Rotate camera
- **Right-click + drag** - Pan camera
- **Scroll wheel** - Zoom in/out
- **Click modules** - View detailed information
- **Auto-rotate** - Station slowly rotates automatically

### Module Information

Click on any colored module to see:
- Module name and function
- Scientific research conducted
- Benefits to life on Earth
- Related NASA imagery

## Educational Content

Each tour stop includes:

### Scientific Information
- Module specifications
- Research capabilities
- Operational details
- Historical context

### Earth Benefits
Every stop explains how ISS research benefits Earth:
- Medical breakthroughs
- Environmental monitoring
- Technology development
- Materials science
- Disaster response

### Examples:
- **Cupola**: Tracks hurricanes and monitors climate change
- **Destiny Lab**: Develops cancer treatments and vaccines
- **Columbus**: Creates stronger materials for construction
- **Kibo**: Designs better drugs through protein crystal growth

## 3D Model Integration

### Using Real ISS Models

The tour supports real 3D models from NASA:

1. **Download a model** (see MODEL_SETUP.md)
2. **Place in** `public/models/iss/`
3. **Restart the app** - model loads automatically
4. **Enhanced tour** with realistic ISS geometry

### Fallback Mode

Without a real model, the tour uses:
- Geometric representation of ISS
- Accurate module positions
- Color-coded sections
- Interactive hotspots

Both modes provide the same educational content and tour functionality.

## Tips for Best Experience

### Performance
- Use Chrome or Firefox for best 3D performance
- Close other tabs to free up GPU resources
- Enable hardware acceleration in browser settings

### Navigation
- Start with the guided tour to learn about each module
- Then explore freely to revisit areas of interest
- Use pause to read information at your own pace

### Learning
- Each stop takes ~30-60 seconds to read
- Complete tour takes ~10-15 minutes
- Revisit specific modules by clicking them directly

## Keyboard Shortcuts (Future Enhancement)

Planned shortcuts:
- `Space` - Pause/Resume tour
- `→` - Next stop
- `←` - Previous stop
- `Esc` - Exit tour
- `R` - Reset camera

## Mobile Experience

The tour is optimized for mobile:
- Touch to rotate
- Pinch to zoom
- Tap modules for information
- Simplified controls for small screens

## Customization

### For Developers

Modify tour stops in `src/utils/tourStops.js`:

```javascript
{
  id: 'custom-stop',
  title: 'Your Title',
  description: 'Your description',
  position: [x, y, z],        // Camera position
  lookAt: [x, y, z],          // Camera target
  duration: 2000,             // Animation duration (ms)
  benefits: 'Earth benefits'
}
```

### Camera Positions

Adjust camera positions for better views:
- **Closer**: Decrease distance from [0, 0, 0]
- **Higher**: Increase Y value
- **Around**: Adjust X and Z values

### Animation Speed

Modify in `ISSTour.jsx`:
```javascript
progress.current += delta * 0.5  // Change 0.5 to adjust speed
```

## Troubleshooting

### Tour Not Starting
- Refresh the page
- Check browser console for errors
- Ensure WebGL is enabled

### Camera Not Moving
- Click "Exit Tour" and restart
- Check if pause is active
- Verify tour mode is enabled

### Information Not Showing
- Scroll down to see full panel
- Check if another panel is open
- Close module info before starting tour

### Performance Issues
- Reduce browser window size
- Close other applications
- Use production build: `npm run build`

## Educational Use Cases

### Classroom
- Project on screen for group learning
- Pause at each stop for discussion
- Use as introduction to space stations

### Self-Study
- Complete full tour for overview
- Revisit specific modules for deep dives
- Take notes on Earth benefits

### Presentations
- Use tour mode for structured presentation
- Free exploration for Q&A sessions
- Screenshot capability for reports

## Future Enhancements

Planned features:
- [ ] Audio narration at each stop
- [ ] Video clips from astronauts
- [ ] Quiz mode to test knowledge
- [ ] Custom tour creation
- [ ] VR support for immersive experience
- [ ] Multi-language support
- [ ] Downloadable tour transcript

## Resources

### Learn More About ISS
- NASA ISS Website: https://www.nasa.gov/station
- ISS Research: https://www.nasa.gov/mission_pages/station/research
- Live ISS Tracker: https://www.nasa.gov/multimedia/nasatv/iss_ustream.html

### 3D Models
- NASA 3D Resources: https://nasa3d.arc.nasa.gov
- ISS Assembly: https://www.nasa.gov/mission_pages/station/structure

### Educational Materials
- ISS Benefits: https://www.nasa.gov/mission_pages/station/research/benefits
- Astronaut Interviews: https://www.nasa.gov/astronauts
- ISS Timeline: https://www.nasa.gov/mission_pages/station/timeline

---

**Enjoy your journey through the International Space Station!** 🚀🌍✨

*Experience 25 years of continuous human presence in space and discover how ISS research benefits life on Earth.*
