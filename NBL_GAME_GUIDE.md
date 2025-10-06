# 🌊 Welcome to the NBL! - Complete Game Guide

## Overview
An interactive educational simulation game inspired by NASA's Neutral Buoyancy Laboratory (NBL), where astronauts train underwater to simulate weightlessness for spacewalk preparation.

## 🎮 Game Features

### **1. Realistic 3D Astronaut Model**
- **Model**: Uses NASA's "meetme.glb" 3D astronaut model
- **Animations**: Context-aware animations for each game mode
  - Floating/bobbing in buoyancy mode
  - Careful navigation in hatch entry
  - Working movements during repairs
  - Forward lean when moving along handrails
  - Slower, heavier movements on lunar surface
- **Visual Feedback**:
  - Green emissive glow when achieving neutral buoyancy
  - Task progress ring above astronaut
  - Directional lights indicating movement direction
  - Special golden glow in lunar mode

### **2. Underwater Physics Simulation**
```javascript
// Real physics calculations:
- Astronaut mass: 80 kg
- Suit mass: 120 kg
- Adjustable weights: 0-200 kg
- Water density: 1000 kg/m³
- Astronaut volume: 0.25 m³
- Gravity: 9.81 m/s²
- Drag coefficient: 0.5

// Buoyancy force calculation:
buoyancyForce = waterDensity × astronautVolume × gravity
weightForce = totalMass × gravity
netForce = buoyancyForce - weightForce

// With drag:
dragForce = -dragCoefficient × velocity × |velocity|
acceleration = (netForce + dragForce) / totalMass
```

### **3. Immersive Underwater Environment**
- **Lighting**: Directional underwater lighting with blue tint
- **Fog**: Realistic water fog effect (8-35 units)
- **Bubbles**: 150 animated particles rising to surface
- **Light Shafts**: Volumetric light rays from above
- **Pool Structure**:
  - 40×40 unit floor
  - Gradient walls
  - Neutral zone indicator (green highlight)

### **4. Training Missions**

#### **Mission 1: Buoyancy Challenge** 🎯
- **Objective**: Achieve neutral buoyancy for extended period
- **Controls**:
  - `+` / `-` buttons: Adjust weights
  - Automatic physics simulation
- **Success Criteria**: Stay in neutral zone until progress bar fills
- **Scoring**: Base 100 + time bonus (max 100)
- **Physics**: Must balance buoyancy force with weight force

#### **Mission 2: Hatch Entry** 🚪
- **Objective**: Navigate through moving hatch without collisions
- **Controls**:
  - `↑` / `↓`: Adjust hatch position
  - Automatic forward movement
- **Success Criteria**: Pass through hatch opening cleanly
- **Scoring**: Base 100 + time bonus - (collisions × 5)
- **Challenge**: Hatch opening moves, requiring precise timing

#### **Mission 3: Equipment Repair** 🔧
- **Objective**: Connect 4 color-coded wires
- **Controls**:
  - `1`, `2`, `3`, `4`: Select and connect wires
  - Press same number twice to complete connection
- **Success Criteria**: All 4 wires connected
- **Scoring**: Base 100 + time bonus
- **Visual**: Wires glow when connected, checkmarks appear

#### **Mission 4: Handrail Navigation** 🎯
- **Objective**: Move along handrail, reach 5 checkpoints
- **Controls**:
  - `←` / `→` or `A` / `D`: Move along handrail
  - Must maintain neutral buoyancy
- **Success Criteria**: Reach all 5 checkpoints
- **Scoring**: Base 100 + time bonus - (drifts × 3)
- **Challenge**: Drifting too far from neutral zone counts as penalty

#### **Bonus Mission: Lunar Dive** 🌙
- **Unlock**: Intentionally sink to pool bottom (Y ≥ 450)
- **Environment**: Transforms to lunar surface
  - Gray rocky terrain
  - Starfield background
  - Earth visible in sky
  - Craters on surface
- **Objective**: Collect 5 lunar rock samples
- **Controls**: `←` / `→` or `A` / `D` to move
- **Scoring**: Base 200 + time bonus (max 150)
- **Special**: Simulates low-gravity lunar training

### **5. User Controls**

#### **Weight Adjustment** (Buoyancy Mode):
- **Increase**: `+` button or keyboard
- **Decrease**: `-` button or keyboard
- **Range**: 0-200 kg
- **Effect**: Immediate impact on buoyancy

#### **Movement Controls**:
- **Hatch Mode**: `↑` `↓` arrows
- **Handrail Mode**: `←` `→` arrows or `A` `D` keys
- **Lunar Mode**: `←` `→` arrows or `A` `D` keys
- **Repair Mode**: Number keys `1-4`

#### **Game Controls**:
- **Start**: Click "Start Training"
- **Reset**: `↻` Reset button
- **Back**: `←` Back arrow (top-left)
- **Info**: `ℹ` Info toggle

### **6. Scoring System**

#### **Score Components**:
```javascript
Base Score:
- Buoyancy Challenge: 100 points
- Training Tasks: 100 points each
- Lunar Mission: 200 points (bonus)

Time Bonus:
- Buoyancy/Training: max(0, 100 - timeElapsed)
- Lunar: max(0, 150 - timeElapsed)

Penalties:
- Hatch collisions: -5 points each
- Handrail drifts: -3 points each

Total Score = Base + Time Bonus - Penalties
```

#### **Performance Tracking**:
- Individual task scores
- Cumulative total score
- Completed tasks list
- Time elapsed per task
- Error counts

### **7. Visual Feedback**

#### **Astronaut States**:
- **Neutral Buoyancy**: Green glow + ring indicator
- **Floating**: Blue upward arrow
- **Sinking**: Red downward arrow
- **Task Progress**: Yellow ring (0-100%)
- **Lunar Mode**: Golden/orange glow

#### **Environment Indicators**:
- **Neutral Zone**: Green highlighted area
- **Target Line**: Bright green horizontal line
- **Checkpoints**: Yellow (unreached) → Green (reached)
- **Wires**: Color-coded with glow effects
- **Samples**: Golden glow with pulsing effect

### **8. Sound & Immersion** (Recommended Additions)

#### **Suggested Sound Effects**:
```javascript
// Underwater ambience
- Bubbles rising
- Muffled underwater sounds
- Breathing apparatus (oxygen flow)
- Radio communications

// Interactions
- Weight adjustment clicks
- Task completion chimes
- Collision impacts
- Wire connection beeps
- Sample collection sounds

// Lunar mode
- Different ambience (no water sounds)
- Footsteps on lunar surface
- Radio static
```

## 🛠️ Technical Implementation

### **Technology Stack**:
- **Framework**: React + React Three Fiber
- **3D Engine**: Three.js
- **Animation**: Framer Motion
- **Physics**: Custom implementation
- **Models**: GLTF format (.glb)

### **Key Components**:

#### **1. AstronautModel Component**:
```javascript
- Loads and clones 3D model
- Applies context-aware animations
- Handles material properties (emissive glow)
- Renders visual feedback (lights, rings)
- Updates based on game state
```

#### **2. UnderwaterScene Component**:
```javascript
- Manages environment rendering
- Creates bubble particles
- Handles lighting (ambient, directional, point)
- Switches between underwater/lunar environments
- Fog effects and atmosphere
```

#### **3. TrainingObjects Component**:
```javascript
- Renders mission-specific objects
- Hatch structure with moving opening
- Repair panel with wires
- Handrail with checkpoints
- Lunar samples
```

#### **4. Physics Engine**:
```javascript
- Real-time buoyancy calculations
- Velocity and acceleration updates
- Drag force simulation
- Boundary detection
- Collision detection
```

### **Performance Optimizations**:
- Model cloning (prevents re-loading)
- Efficient particle systems
- Conditional rendering
- Frame-rate independent physics
- Memoized calculations

## 🎓 Educational Value

### **Learning Objectives**:
1. **Physics Concepts**:
   - Buoyancy and Archimedes' principle
   - Mass, volume, and density relationships
   - Force equilibrium
   - Drag forces in fluids

2. **Astronaut Training**:
   - Purpose of NBL facility
   - Spacewalk preparation techniques
   - Task complexity in space suits
   - Importance of neutral buoyancy

3. **Space Exploration**:
   - ISS maintenance procedures
   - Lunar surface operations
   - Equipment repair protocols
   - Navigation in microgravity simulation

### **Real-World Connections**:
- **NASA's NBL**: 40-foot-deep pool in Houston
- **Training Duration**: 6-7 hours per spacewalk hour
- **Suit Weight**: ~300 lbs on Earth
- **Actual Missions**: Hubble repairs, ISS assembly

## 🚀 Future Enhancements

### **Recommended Additions**:

1. **Oxygen System**:
   ```javascript
   - Oxygen meter (depletes over time)
   - Refill stations
   - Penalty for running out
   - Adds urgency to missions
   ```

2. **Multiplayer Mode**:
   - Cooperative tasks
   - Competitive scoring
   - Real-time synchronization

3. **More Missions**:
   - Solar panel installation
   - Antenna alignment
   - Cargo transfer
   - Emergency scenarios

4. **Advanced Physics**:
   - Water currents
   - Suit air pockets
   - Tool handling
   - Tether dynamics

5. **VR Support**:
   - WebXR integration
   - Hand tracking
   - 360° environment
   - Immersive controls

6. **Difficulty Levels**:
   - Easy: Larger neutral zones, more time
   - Medium: Current settings
   - Hard: Smaller zones, time pressure, currents

7. **Achievement System**:
   - Perfect runs (no errors)
   - Speed records
   - Combo bonuses
   - Unlockable content

8. **Realistic Astronaut Model**:
   - Full EMU (Extravehicular Mobility Unit)
   - Animated joints
   - Tool attachments
   - Helmet reflections

## 📊 Game Statistics

### **Current Implementation**:
- **Total Missions**: 5 (4 main + 1 bonus)
- **3D Models**: 1 astronaut model
- **Particle Effects**: 150-200 particles
- **Physics Updates**: 10 times per second
- **Max Score**: ~700 points (perfect run)
- **Average Playtime**: 10-15 minutes

### **Code Statistics**:
- **Total Lines**: ~1,700
- **Components**: 4 main 3D components
- **Game States**: 6 states
- **Physics Variables**: 10+
- **Control Keys**: 8 different inputs

## 🎮 Tips for Players

### **Buoyancy Challenge**:
- Start with 50kg weights
- Adjust in small increments (±5kg)
- Wait for velocity to stabilize
- Neutral zone tolerance: ±20 units

### **Hatch Entry**:
- Watch astronaut position carefully
- Adjust hatch preemptively
- Smooth movements prevent collisions
- Practice timing

### **Repair Mission**:
- Memorize wire positions
- Connect systematically (1-4 in order)
- Double-press quickly
- No penalty for mistakes

### **Handrail Navigation**:
- Maintain steady speed
- Stay close to neutral zone
- Plan checkpoint approach
- Minimize drift corrections

### **Lunar Mission**:
- Move slowly and deliberately
- Samples have large collection radius
- No time pressure - explore!
- Enjoy the bonus points

## 🏆 Achievements (Suggested)

- **Perfect Balance**: Complete buoyancy with no drift
- **Smooth Operator**: Hatch entry with 0 collisions
- **Speed Demon**: Complete any task in under 30s
- **Lunar Explorer**: Find all 5 samples
- **Master Trainer**: Complete all missions
- **High Score**: Achieve 650+ total points
- **Efficiency Expert**: Average time bonus > 75

## 📚 Additional Resources

- **NASA NBL**: https://www.nasa.gov/centers/johnson/pdf/167748main_FS_NBL.pdf
- **Spacewalk Training**: https://www.nasa.gov/mission_pages/station/spacewalks/
- **Three.js Docs**: https://threejs.org/docs/
- **React Three Fiber**: https://docs.pmnd.rs/react-three-fiber/

---

**Built for NASA Space Apps Challenge 2025**
*Combining education, physics, and fun in an immersive 3D experience!* 🚀🌊🌙
