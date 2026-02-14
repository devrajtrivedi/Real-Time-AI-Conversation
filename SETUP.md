# 🚀 Quick Setup Guide

## Prerequisites
- OpenAI API key with Realtime API access

## Setup Steps

1. **Add your OpenAI API key**
   ```bash
   cd server
   cp .env.example .env
   # Edit .env and add: OPENAI_API_KEY=your_key_here
   ```

2. **Start the backend server** (Terminal 1)
   ```bash
   cd server
   npm start
   ```
   Server will run on http://localhost:3001

3. **Start the frontend** (Terminal 2)
   ```bash
   npm run dev
   ```
   App will open at http://localhost:5173

4. **Use the application**
   - Click "Connect to Server"
   - Click "Start Conversation"
   - Allow microphone access
   - Talk with AI about the underwater scene!

## What to Expect
- AI will greet you and ask about the underwater image
- Conversation lasts 1 minute
- AI may trigger visual effects (zoom, rotate, sparkles)
- Voice visualizer shows when AI is speaking/listening

## Troubleshooting
- **"Server Not Connected"**: Make sure backend is running on port 3001
- **"Failed to access microphone"**: Allow microphone permissions in browser
- **"OpenAI API key not configured"**: Add your API key to `server/.env`

Enjoy your AI conversation adventure! 🌊
