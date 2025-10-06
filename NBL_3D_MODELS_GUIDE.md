# 🚀 NBL Game - 3D Models Guide

## 📦 Current Models in Project

1. **Astronaut Models**
   - `/models/iss/astro.glb` - Main astronaut model
   - `/models/iss/meetme.glb` - Alternative astronaut model

2. **Environment Models**
   - `/models/iss/ISS_stationary.glb` - Full ISS model
   - `/models/iss/cupola.glb` - ISS Cupola module
   - `/models/iss/earth.glb` - Earth model
   - `/models/iss/moon.glb` - Moon model
   - `/models/iss/sun.glb` - Sun model
   - `/models/iss/scene.gltf` - General scene model

## 🎮 Essential 3D Models for a Fantastic Game

### 1. **Astronaut & Equipment**

#### a) **Main Astronaut (EVA Suit)**
- **File**: `/models/astronaut/astronaut_eva.glb`
- **Purpose**: Player character
- **Features**:
  - Detailed EVA suit with NASA branding
  - Articulated joints for natural movement
  - Glowing visor effect
  - Oxygen tank with level indicator
  - MMU (Manned Maneuvering Unit)

#### b) **Training Suit**
- **File**: `/models/astronaut/training_suit.glb`
- **Purpose**: Neutral buoyancy training
- **Features**:
  - SCUBA-like training suit
  - Weight system
  - Buoyancy control device
  - Tethers and safety lines

### 2. **Environment Models**

#### a) **NBL (Neutral Buoyancy Lab) Pool**
- **File**: `/models/environment/nbl_pool.glb`
- **Purpose**: Main training environment
- **Features**:
  - 202ft x 102ft pool (scaled)
  - Underwater lighting rigs
  - Depth markers
  - Wave machine system
  - Observation windows

#### b) **ISS Training Modules**
- **File**: `/models/iss/training_modules.glb`
- **Purpose**: Realistic ISS replicas
- **Includes**:
  - Destiny Lab Module
  - Node 1 (Unity)
  - Airlock
  - Truss segments
  - Solar arrays

### 3. **Interactive Elements**

#### a) **Tools & Equipment**
- **File**: `/models/tools/astronaut_tools.glb`
- **Includes**:
  - Pistol Grip Tool (PGT)
  - Safety tethers
  - Foot restraints
  - Camera equipment
  - Sample collection containers

#### b) **Training Props**
- **File**: `/models/props/training_props.glb`
- **Includes**:
  - Handrails
  - Equipment mounts
  - Mock solar panels
  - Docking adapters
  - Wire harnesses

## 🎯 Recommended Additions

### 1. **Advanced Astronaut**
- **File**: `/models/astronaut/advanced_eva.glb`
- **Features**:
  - Next-gen xEMU suit
  - Enhanced mobility joints
  - HUD in helmet
  - Multiple tool attachments

### 2. **Lunar Surface**
- **File**: `/models/environment/lunar_terrain.glb`
- **Features**:
  - Realistic regolith
  - Craters and boulders
  - Lunar lander
  - Equipment cache

### 3. **Space Station Exterior**
- **File**: `/models/iss/iss_exterior.glb`
- **Features**:
  - Full ISS exterior
  - Docking ports
  - Solar panel articulation
  - Visiting spacecraft

## 📝 Implementation Notes

1. **Optimization**:
   - Keep polygon counts reasonable
   - Use LOD (Level of Detail) models
   - Compress textures
   - Combine meshes where possible

2. **File Organization**:
   ```
   /public/models/
   ├── astronaut/
   │   ├── astronaut_eva.glb
   │   └── training_suit.glb
   ├── environment/
   │   ├── nbl_pool.glb
   │   └── lunar_terrain.glb
   ├── iss/
   │   ├── training_modules.glb
   │   └── iss_exterior.glb
   └── tools/
       ├── astronaut_tools.glb
       └── training_props.glb
   ```

3. **Performance Tips**:
   - Use instancing for repeated objects
   - Implement occlusion culling
   - Use normal maps for details
   - Optimize shaders

## 🔧 Required Model Specifications

| Model Type          | Max Polygons | Max Texture Size | Animation | Physics | Notes                    |
|---------------------|-------------:|-----------------:|:---------:|:-------:|--------------------------|
| Main Astronaut      | 50,000      | 2048x2048       | ✅        | ✅      | Rigged for animation     |
| Environment         | 100,000     | 4096x4096       | ❌        | ✅      | Use modular pieces       |
| Tools & Equipment   | 5,000       | 1024x1024       | ✅        | ✅      | Keep simple              |
| Training Props      | 10,000      | 1024x1024       | ❌        | ✅      | Combine where possible   |

## 🎨 Visual Style Guide

- **Textures**: PBR materials (metalness/roughness)
- **Scale**: 1 unit = 1 meter
- **Up Axis**: Y-up
- **Format**: GLB (binary glTF)
- **Animations**: Include in GLB or as separate files

## 🚀 Next Steps

1. **Source Models**:
   - [NASA 3D Resources](https://nasa3d.arc.nasa.gov/)
   - [Sketchfab - NASA](https://sketchfab.com/NASA)
   - [TurboSquid - NASA](https://www.turbosquid.com/Search/3D-Models/nasa)

2. **Optimization Tools**:
   - Blender for optimization
   - glTF-Pipeline for compression
   - Draco compression for web

3. **Testing**:
   - Check in WebGL viewer
   - Test on target devices
   - Profile performance

This guide provides a comprehensive list of 3D models needed to create a fantastic NBL game experience while maintaining performance and visual quality.
