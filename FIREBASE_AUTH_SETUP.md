# Firebase Authentication Setup Guide

## ✅ What's Been Configured

### 1. **Firebase Configuration** (`/src/firebase/config.js`)
- Firebase app initialized with your project credentials
- Google Authentication provider configured
- Analytics enabled
- Helper functions for sign-in, sign-out, and auth state monitoring

### 2. **Authentication UI Components**
- **AuthButton** (`/src/components/AuthButton.jsx`) - Google sign-in/sign-out button with user profile
- **Header** (`/src/components/Header.jsx`) - Updated to include authentication

### 3. **Firebase Package**
- Firebase SDK v10.7.1 installed
- Includes Authentication and Analytics modules

## 🔧 Firebase Console Setup Required

To enable Google Authentication, you need to configure it in the Firebase Console:

### Step 1: Enable Google Authentication
1. Go to [Firebase Console](https://console.firebase.google.com/project/vibe-hack)
2. Navigate to **Authentication** → **Sign-in method**
3. Click on **Google** provider
4. Toggle **Enable**
5. Add your **support email** (e.g., someonedontknow700@gmail.com)
6. Click **Save**

### Step 2: Add Authorized Domains
1. In **Authentication** → **Settings** → **Authorized domains**
2. Add these domains:
   - `localhost` (for development)
   - `iss-earth-explorer.web.app` (your primary Firebase hosting domain)
   - `iss-earth-explorer.firebaseapp.com` (alternative Firebase domain)

## 🚀 How It Works

### User Authentication Flow:
1. User clicks **"Sign in with Google"** button in header
2. Google popup appears for authentication
3. After successful login:
   - User's profile photo and name appear in header
   - User info is stored in Firebase Auth
4. Click on profile to see dropdown with sign-out option

### Available Auth Functions:

```javascript
import { signInWithGoogle, logOut, onAuthChange } from './firebase/config';

// Sign in with Google
const user = await signInWithGoogle();

// Sign out
await logOut();

// Listen to auth state changes
const unsubscribe = onAuthChange((user) => {
  if (user) {
    console.log('User signed in:', user.displayName);
  } else {
    console.log('User signed out');
  }
});
```

## 📱 Features Implemented

### AuthButton Component:
- ✅ Google Sign-In button (when not authenticated)
- ✅ User profile display with photo and name
- ✅ Dropdown menu with user info
- ✅ Sign-out functionality
- ✅ Loading states
- ✅ Smooth animations

### Header Component:
- ✅ Project branding: "ISS: Earth Explorer"
- ✅ Navigation menu
- ✅ Authentication button integrated
- ✅ Responsive design

## 🔐 Security Notes

1. **API Keys**: The Firebase config contains public API keys - this is safe for client-side apps
2. **Security Rules**: Configure Firestore/Storage security rules in Firebase Console if you add database features
3. **Authorized Domains**: Only whitelisted domains can use authentication

## 🎨 Customization

### Change Sign-In Button Text:
Edit `/src/components/AuthButton.jsx`:
```javascript
{loading ? 'Signing in...' : 'Sign in with Google'}
```

### Add More Auth Providers:
In `/src/firebase/config.js`, add providers like:
```javascript
import { FacebookAuthProvider, TwitterAuthProvider } from "firebase/auth";
```

## 📦 Deployment

When deploying, the authentication will work automatically on:
- **Development**: `http://localhost:5173`
- **Production**: `https://iss-earth-explorer.web.app`

Just make sure these domains are authorized in Firebase Console.

### Deploy Command:
```bash
npm run build
firebase deploy --only hosting:iss-explorer
```

## 🐛 Troubleshooting

### "Unauthorized domain" error:
- Add your domain to authorized domains in Firebase Console

### Popup blocked:
- User needs to allow popups for your site
- Alternative: Use `signInWithRedirect` instead of `signInWithPopup`

### Analytics not working:
- Check if analytics is blocked by browser extensions
- Verify measurementId in Firebase config

## 📚 Next Steps

1. ✅ Enable Google Auth in Firebase Console (required)
2. ✅ Test authentication in development
3. ✅ Deploy to Firebase Hosting
4. Consider adding:
   - User profile page
   - Save user preferences to Firestore
   - Track user activity with Analytics
   - Add more authentication providers

## 🔗 Resources

- [Firebase Authentication Docs](https://firebase.google.com/docs/auth)
- [Firebase Console](https://console.firebase.google.com/project/vibe-hack)
- [Google Sign-In Guide](https://firebase.google.com/docs/auth/web/google-signin)
