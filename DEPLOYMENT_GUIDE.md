# 🚀 Deployment Guide - ISS Earth Explorer

## 📍 Live URL
**Primary Domain**: https://iss-earth-explorer.web.app

## 🔧 Firebase Configuration

### Project Details:
- **Project ID**: `vibe-hack`
- **Hosting Site**: `iss-earth-explorer`
- **Firebase Console**: https://console.firebase.google.com/project/vibe-hack

### Configured Domains:
- **Production**: `https://iss-earth-explorer.web.app`
- **Alternative**: `https://iss-earth-explorer.firebaseapp.com`
- **Development**: `http://localhost:5173`

## 📦 Deployment Commands

### Quick Deploy (Recommended):
```bash
npm run build && firebase deploy --only hosting:iss-explorer
```

### Step-by-Step:
```bash
# 1. Build the production app
npm run build

# 2. Deploy to Firebase Hosting
firebase deploy --only hosting:iss-explorer
```

### Preview Before Deploy:
```bash
npm run build
firebase hosting:channel:deploy preview --only hosting:iss-explorer
```

## ✅ Pre-Deployment Checklist

- [ ] All changes committed to git
- [ ] Environment variables configured (if any)
- [ ] Firebase authentication enabled in console
- [ ] Authorized domains added in Firebase Console
- [ ] Build completes without errors
- [ ] Test locally with `npm run dev`

## 🔐 Firebase Authentication Setup

### Required Steps in Firebase Console:

1. **Enable Google Authentication**:
   - Go to: https://console.firebase.google.com/project/vibe-hack/authentication/providers
   - Click on **Google** provider
   - Toggle **Enable**
   - Add support email: `someonedontknow700@gmail.com`
   - Click **Save**

2. **Add Authorized Domains**:
   - Go to: https://console.firebase.google.com/project/vibe-hack/authentication/settings
   - Under **Authorized domains**, ensure these are added:
     - `localhost`
     - `iss-earth-explorer.web.app`
     - `iss-earth-explorer.firebaseapp.com`

## 📊 Build Information

### Latest Build Stats:
- **Bundle Size**: ~1.55 MB (minified)
- **Gzipped**: ~429 KB
- **Build Time**: ~7 seconds
- **Files**: 12 static files

### Build Output:
```
dist/
├── index.html
├── assets/
│   ├── index-[hash].css
│   └── index-[hash].js
└── [other static assets]
```

## 🌐 Custom Domain (Optional)

To add a custom domain:

1. Go to Firebase Console → Hosting
2. Click **Add custom domain**
3. Follow the DNS configuration steps
4. Add domain to authorized domains in Authentication settings

## 🔄 Continuous Deployment

### GitHub Actions (Optional):
Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Firebase

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run build
      - uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: '${{ secrets.GITHUB_TOKEN }}'
          firebaseServiceAccount: '${{ secrets.FIREBASE_SERVICE_ACCOUNT }}'
          channelId: live
          projectId: vibe-hack
```

## 🐛 Troubleshooting

### Build Fails:
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Deploy Fails:
```bash
# Re-login to Firebase
firebase logout
firebase login
firebase deploy --only hosting:iss-explorer
```

### Authentication Issues:
- Verify domains are authorized in Firebase Console
- Check browser console for errors
- Ensure Firebase config is correct in `/src/firebase/config.js`

## 📈 Post-Deployment

### Verify Deployment:
1. Visit: https://iss-earth-explorer.web.app
2. Test Google Sign-In
3. Check all navigation links
4. Test on mobile devices
5. Verify 3D models load correctly

### Monitor Performance:
- Firebase Console → Hosting → Usage
- Firebase Console → Analytics → Dashboard
- Check browser DevTools for errors

## 🔗 Quick Links

- **Live Site**: https://iss-earth-explorer.web.app
- **Firebase Console**: https://console.firebase.google.com/project/vibe-hack
- **Authentication Settings**: https://console.firebase.google.com/project/vibe-hack/authentication
- **Hosting Dashboard**: https://console.firebase.google.com/project/vibe-hack/hosting

## 📝 Notes

- Firebase hosting includes automatic SSL/HTTPS
- CDN distribution for global performance
- Automatic cache invalidation on new deploys
- 10GB storage and 360MB/day bandwidth on free tier
