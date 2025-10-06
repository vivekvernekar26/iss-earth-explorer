# Groq AI Setup Instructions

## Enable AI-Powered Tour Guide Responses

Your tour guide uses Groq AI (llama-3.3-70b-versatile) for intelligent, conversational responses.

### Setup Steps:

1. **Create `.env` file** in the project root (if not exists):
   ```bash
   cp .env.example .env
   ```

2. **Add your Groq API key** to `.env`:
   ```
   VITE_GROQ_API_KEY=your_groq_api_key_here
   ```

3. **Restart the dev server**:
   ```bash
   npm run dev
   ```

### How It Works:

- **Without API key**: Uses pre-written narrations (still works!)
- **With API key**: AI generates dynamic, context-aware responses to your questions

### Features:

✅ **Conversational AI** - Natural dialogue with the tour guide
✅ **Context-aware** - Knows which module you're exploring
✅ **Educational** - Provides detailed, accurate information
✅ **Voice responses** - Speaks answers using text-to-speech

### API Key Provided:

```
***REMOVED***
```

This key is already configured in your voice narration system!

### Test It:

1. Start the tour
2. Wait for narration to finish
3. Click "Yes" when prompted "Any questions?"
4. Ask: "How fast does the ISS travel?"
5. The AI will respond with detailed information!

---

**Note**: The Groq AI integration is already built into:
- `/src/utils/voiceNarration.js` - `askTourGuide()` function
- Uses llama-3.3-70b-versatile model
- 131K context window, 32K max completion tokens
