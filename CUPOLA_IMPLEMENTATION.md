# ISS Cupola Interactive Earth View - Implementation Guide

## ✅ Completed Features

### 1. Enhanced API Integration
- ✅ EONET API for natural events (fires, storms, auroras)
- ✅ Coordinate-based NASA imagery fetching
- ✅ EPIC API for real-time Earth photos

### 2. State Management
- ✅ Location selection tracking
- ✅ Educational mode toggle
- ✅ Day/Night mode switching
- ✅ Cupola interior visibility toggle

## 🚀 Implementation Steps

### Phase 1: Enhanced Earth Model (PRIORITY)

**File**: `/src/components/EarthModel.jsx`

**Features to Add**:
1. **NASA Blue Marble Textures**
   - Day texture: Use NASA Visible Earth Blue Marble
   - Night texture: Earth at night with city lights
   - Cloud overlay: Real-time cloud data

2. **Click Interaction**
   - Raycasting to detect Earth clicks
   - Convert 3D coordinates to lat/lon
   - Trigger data fetch on click

3. **Event Markers**
   - Display EONET events as 3D markers
   - Color-coded by event type (fire=red, storm=blue, etc.)
   - Pulsing animation for active events

4. **Orbital Animation**
   - Slow Earth rotation (configurable speed)
   - Sunrise/sunset lighting transitions
   - Educational mode: slower rotation with data overlays

**Code Structure**:
```jsx
const EarthModel = ({ 
  issPosition, 
  onLocationClick, 
  eonetEvents,
  educationalMode,
  dayNightMode 
}) => {
  // Raycasting for clicks
  const handleClick = (event) => {
    // Convert intersection point to lat/lon
    // Call onLocationClick(lat, lon)
  }
  
  // Texture switching
  const earthTexture = dayNightMode === 'day' ? dayTexture : nightTexture
  
  // Event markers
  eonetEvents.map(event => (
    <EventMarker 
      position={latLonToVector3(event.coordinates)}
      type={event.categories[0]}
    />
  ))
}
```

### Phase 2: Location Info Panel

**File**: `/src/components/CupolaView.jsx`

**Features**:
1. **Floating Info Panel**
   - Shows when location is clicked
   - Displays NASA imagery
   - Event information
   - Educational facts

2. **Panel Content**:
   - Image/video thumbnail
   - Location name
   - Date/time captured
   - Scientific context
   - Related EONET events

**UI Design**:
```jsx
{selectedLocation && (
  <motion.div className="location-info-panel">
    <img src={locationData.imageUrl} />
    <h3>{locationData.title}</h3>
    <p>{locationData.description}</p>
    <div className="events">
      {nearbyEvents.map(event => (
        <EventCard event={event} />
      ))}
    </div>
  </motion.div>
)}
```

### Phase 3: Cupola Interior Model

**Features**:
1. **3D Cupola Model**
   - Low-poly interior (.glb format)
   - 7 window frames
   - Camera positioned inside
   - Toggle visibility

2. **Camera Controls**:
   - Free pan and rotate
   - Look through windows
   - Zoom in/out
   - Reset view button

3. **Lighting**:
   - Ambient light (soft)
   - Directional light (simulating sun)
   - Dynamic lighting based on ISS position

### Phase 4: Educational Mode

**Features**:
1. **Data Overlays**:
   - Temperature maps
   - Deforestation zones
   - Urban light pollution
   - Cloud coverage

2. **Slow Motion**:
   - Reduced Earth rotation speed
   - Highlighted regions
   - Info tooltips

3. **Educational Facts**:
   - Pop-up facts about visible regions
   - Climate change indicators
   - Human impact visualization

### Phase 5: Optimization

**Performance**:
1. **Asset Optimization**:
   - Compress textures (< 2MB each)
   - Use .glb for 3D models
   - Lazy load images
   - Total assets < 100MB

2. **Mobile Support**:
   - Touch controls
   - Responsive UI
   - Reduced quality on mobile
   - Progressive loading

3. **Browser Compatibility**:
   - WebGL fallbacks
   - Texture compression
   - Performance monitoring

## 📁 Required Assets

### Textures (from NASA)
1. **Earth Day**: `earth_day_8k.jpg` (NASA Blue Marble)
2. **Earth Night**: `earth_night_4k.jpg` (Black Marble)
3. **Clouds**: `earth_clouds_2k.jpg` (MODIS)
4. **Normal Map**: `earth_normal_2k.jpg`

### 3D Models
1. **Cupola Interior**: `cupola_interior.glb` (< 5MB)
2. **ISS Marker**: Simple sphere/icon

### Audio (Optional)
1. **Ambient**: Soft space ambience
2. **Click**: Interaction sound

## 🔗 NASA Data Sources

### APIs Used
1. **EPIC**: https://epic.gsfc.nasa.gov/api/natural
2. **EONET**: https://eonet.gsfc.nasa.gov/api/v3/events
3. **NASA Images**: https://images-api.nasa.gov
4. **ISS Position**: https://api.wheretheiss.at/v1/satellites/25544

### Texture Sources
1. **Blue Marble**: https://visibleearth.nasa.gov/collection/1484/blue-marble
2. **Black Marble**: https://earthobservatory.nasa.gov/features/NightLights
3. **MODIS Clouds**: https://worldview.earthdata.nasa.gov/

## 🎯 User Flow

1. **Enter Cupola View**
   - See Earth from ISS perspective
   - Cupola interior visible (toggle off if desired)
   - Earth slowly rotating

2. **Explore Earth**
   - Pan/rotate camera to look around
   - Click on Earth regions
   - See NASA imagery and data

3. **View Events**
   - EONET events marked on Earth
   - Click markers for details
   - Real-time natural phenomena

4. **Educational Mode**
   - Toggle to slow rotation
   - See data overlays
   - Learn about Earth systems

5. **Return to Orbit**
   - Reset camera view
   - Clear selections
   - Continue exploring

## 🛠️ Next Steps

1. ✅ Update API functions (DONE)
2. ⏳ Enhance EarthModel with textures and clicking
3. ⏳ Add location info panel UI
4. ⏳ Implement Cupola interior model
5. ⏳ Add educational mode features
6. ⏳ Optimize and test

## 📝 Notes

- Keep all changes in existing files
- Use NASA public domain assets
- Ensure mobile compatibility
- Test performance on low-end devices
- Add loading states for all async operations
