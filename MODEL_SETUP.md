# ISS 3D Model Setup Guide

## Option 1: Download from NASA 3D Resources (Recommended)

### Step 1: Download the Model

Visit one of these sources to get a free ISS 3D model:

1. **NASA 3D Resources** (Best Quality)
   - URL: https://nasa3d.arc.nasa.gov/detail/iss-internal
   - Download format: **glTF (.gltf + .bin)** or **OBJ**
   - File: "International Space Station"

2. **Sketchfab** (Alternative - Good Quality)
   - URL: https://sketchfab.com/3d-models/iss-international-space-station-9a5d976bcbf84f9eaa59134f49c5f7b5
   - Download format: **glTF**
   - License: Creative Commons

3. **NASA's Gateway to Astronaut Photography**
   - URL: https://eol.jsc.nasa.gov/
   - 3D models section

### Step 2: Prepare the Model

1. **Download the model** in glTF format (preferred) or OBJ format
2. **Extract the files** if it's a ZIP archive
3. **Create a models directory** in your project:
   ```bash
   mkdir -p public/models/iss
   ```
4. **Copy the model files** to `public/models/iss/`
   - For glTF: Copy `scene.gltf`, `scene.bin`, and any texture files
   - For OBJ: Copy `model.obj`, `model.mtl`, and texture files

### Expected File Structure:
```
public/
└── models/
    └── iss/
        ├── scene.gltf       (or model.obj)
        ├── scene.bin        (binary data)
        └── textures/        (texture images)
            ├── texture1.jpg
            └── texture2.jpg
```

## Option 2: Use a Simplified Model (Quick Start)

If you can't download a model immediately, the app will use the geometric ISS model that's already implemented. You can upgrade to a real model later.

## Converting Models (If Needed)

If you have the model in a different format:

### Convert OBJ to glTF:
```bash
# Install gltf-pipeline
npm install -g gltf-pipeline

# Convert OBJ to glTF
obj2gltf -i model.obj -o scene.gltf
```

### Optimize glTF:
```bash
# Compress and optimize
gltf-pipeline -i scene.gltf -o scene-optimized.gltf -d
```

## Model Specifications

For best performance, ensure your model:
- **File size**: < 50MB (optimized)
- **Polygon count**: < 100,000 triangles
- **Textures**: Compressed (JPG or WebP)
- **Format**: glTF 2.0 (binary .glb preferred)

## Testing the Model

After placing the model files:

1. Start the dev server:
   ```bash
   npm run dev
   ```

2. Open browser console (F12)
3. Navigate to ISS Tour
4. Check for loading errors

## Troubleshooting

### Model Not Loading
- Check file paths are correct
- Verify model format is supported
- Check browser console for errors
- Ensure all texture files are present

### Performance Issues
- Reduce polygon count using Blender
- Compress textures
- Use .glb format instead of .gltf
- Enable Draco compression

### Model Too Large/Small
- Adjust the `scale` prop in ISSModelReal component
- Typical scale values: 0.001 to 0.1

## Quick Download Links

**Recommended Models** (Free & Public Domain):

1. **ISS Complete Model**
   - https://nasa3d.arc.nasa.gov/detail/iss-internal
   - Format: glTF
   - Size: ~30MB

2. **ISS Simplified**
   - https://sketchfab.com/3d-models/international-space-station-iss-9a5d976bcbf84f9eaa59134f49c5f7b5
   - Format: glTF
   - Size: ~15MB

## After Setup

Once the model is in place, the app will automatically:
- Load the real ISS model
- Enable interactive tour with camera animations
- Show detailed module hotspots
- Provide smooth transitions between tour stops

---

**Note**: The application works with or without a real model. The geometric fallback is already implemented.
