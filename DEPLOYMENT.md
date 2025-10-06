# Deployment Guide - ISS Explorer

## Pre-Deployment Checklist

### 1. Install Dependencies
```bash
npm install
```

### 2. Test Locally
```bash
npm run dev
```
Visit `http://localhost:5173` to verify everything works.

### 3. Build for Production
```bash
npm run build
```

## Deployment Options

### Option 1: Vercel (Recommended - Easiest)

#### Method A: Vercel CLI
```bash
# Install Vercel CLI globally
npm install -g vercel

# Login to Vercel
vercel login

# Deploy (from project root)
vercel

# For production deployment
vercel --prod
```

#### Method B: GitHub Integration
1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project"
4. Import your GitHub repository
5. Vercel will auto-detect Vite and configure everything
6. Click "Deploy"

**Your app will be live at:** `https://your-project-name.vercel.app`

### Option 2: Netlify

#### Method A: Netlify CLI
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Deploy
netlify deploy

# Production deploy
netlify deploy --prod
```

#### Method B: Drag and Drop
1. Build the project: `npm run build`
2. Go to [netlify.com](https://netlify.com)
3. Drag the `dist` folder to the deploy area

### Option 3: GitHub Pages

1. Install gh-pages:
```bash
npm install -D gh-pages
```

2. Add to `package.json` scripts:
```json
"scripts": {
  "deploy": "npm run build && gh-pages -d dist"
}
```

3. Update `vite.config.js`:
```javascript
export default defineConfig({
  base: '/your-repo-name/',
  plugins: [react()],
})
```

4. Deploy:
```bash
npm run deploy
```

**Your app will be live at:** `https://yourusername.github.io/your-repo-name/`

### Option 4: Custom Server (VPS/Cloud)

1. Build the project:
```bash
npm run build
```

2. Upload the `dist` folder to your server

3. Configure your web server (Nginx example):
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

## Environment Variables

If you need to use environment variables:

1. Create `.env` file (already in `.gitignore`):
```bash
cp .env.example .env
```

2. Add your variables (all must start with `VITE_`):
```
VITE_NASA_API_KEY=your_key_here
```

3. For Vercel/Netlify, add environment variables in their dashboard:
   - Vercel: Project Settings → Environment Variables
   - Netlify: Site Settings → Build & Deploy → Environment

## Post-Deployment Verification

### Test these features:
- [ ] Home page loads with starfield background
- [ ] All three module buttons work (ISS Tour, Cupola View, Neutral Buoyancy)
- [ ] ISS Tour: 3D model loads and is interactive
- [ ] ISS Tour: Clicking modules shows information panels
- [ ] Cupola View: Real-time ISS position loads
- [ ] Cupola View: Earth 3D model renders
- [ ] Cupola View: Date picker works
- [ ] Cupola View: "Take Photo" downloads image
- [ ] Neutral Buoyancy: Game canvas renders
- [ ] Neutral Buoyancy: Physics simulation works
- [ ] Neutral Buoyancy: Task completion works
- [ ] All navigation (back buttons) works
- [ ] Responsive design works on mobile

## Performance Optimization

### Already Implemented:
- ✅ Vite for fast builds and optimized bundles
- ✅ Code splitting with React lazy loading (can be added)
- ✅ Tailwind CSS purging unused styles
- ✅ Asset optimization in production build

### Additional Optimizations (Optional):
```javascript
// In vite.config.js
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'three-vendor': ['three', '@react-three/fiber', '@react-three/drei'],
        },
      },
    },
  },
})
```

## Troubleshooting

### Build Errors
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

### 3D Models Not Showing
- Check browser console for WebGL errors
- Ensure hardware acceleration is enabled
- Try a different browser (Chrome/Firefox recommended)

### API Errors
- Check browser console for CORS errors
- NASA APIs are public and don't require keys
- If rate limited, wait a few minutes

### Blank Page After Deployment
- Check if `base` path is correct in `vite.config.js`
- Verify all routes use `HashRouter` or proper server config
- Check browser console for errors

## Monitoring

### Vercel Analytics (Free)
Add to your project:
```bash
npm install @vercel/analytics
```

```javascript
// In main.jsx
import { Analytics } from '@vercel/analytics/react'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <Analytics />
  </React.StrictMode>,
)
```

## Custom Domain (Optional)

### Vercel:
1. Go to Project Settings → Domains
2. Add your custom domain
3. Update DNS records as instructed

### Netlify:
1. Go to Domain Settings
2. Add custom domain
3. Update DNS records

## SSL Certificate

Both Vercel and Netlify provide free SSL certificates automatically.

## Continuous Deployment

Both platforms support automatic deployments:
- Push to `main` branch → Auto deploy to production
- Push to other branches → Auto deploy to preview URLs

## Backup and Rollback

### Vercel:
- Every deployment is saved
- Rollback from Deployments tab

### Netlify:
- Every deployment is saved
- Rollback from Deploys tab

## Support

- Vercel Docs: https://vercel.com/docs
- Netlify Docs: https://docs.netlify.com
- Vite Docs: https://vitejs.dev

---

**Ready to deploy? Start with Vercel for the easiest experience!** 🚀
