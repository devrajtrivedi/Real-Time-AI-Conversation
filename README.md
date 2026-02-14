# 🌊 AI Conversation Adventure

An interactive real-time voice conversation application where children can talk with AI about a magical underwater scene. Built with React, Node.js, and OpenAI's Realtime API.

## ✨ Features

- **Voice Interaction**: Real-time voice conversation with AI using OpenAI's Realtime API
- **1-Minute Conversations**: Timed conversations designed for short, engaging interactions
- **Visual Feedback**: Animated voice visualizer and image effects
- **Tool Calling**: AI can trigger visual effects on the image (zoom, rotate, sparkles)
- **Child-Friendly Design**: Vibrant colors, smooth animations, and engaging UI
- **Educational**: AI shares fun facts about ocean animals while encouraging imagination

## 🚀 Quick Start

### Prerequisites

- Node.js (v18 or higher)
- OpenAI API key with access to Realtime API
- Modern web browser with microphone access

### Installation

1. **Clone or navigate to the project directory**
   ```bash
   cd /Users/dev/Desktop/react-project/AI-Conversation
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   cd server
   npm install
   ```

4. **Configure environment variables**
   ```bash
   # Create .env file in the server directory
   cp .env.example .env
   
   # Edit .env and add your OpenAI API key
   # OPENAI_API_KEY=your_openai_api_key_here
   ```

### Running the Application

1. **Start the backend server** (in the `server` directory)
   ```bash
   cd server
   npm start
   ```
   
   The server will start on `http://localhost:3001`

2. **Start the frontend** (in a new terminal, from the root directory)
   ```bash
   npm run dev
   ```
   
   The app will open automatically at `http://localhost:5173`

3. **Use the application**
   - Click "Connect to Server" if not automatically connected
   - Click "Start Conversation" and allow microphone access
   - The AI will greet you and start talking about the underwater scene
   - Talk naturally with the AI about what you see
   - Watch for visual effects triggered by the AI!
   - The conversation will last 1 minute

## 🏗️ Project Structure

```
AI-Conversation/
├── src/
│   ├── components/
│   │   ├── ImageDisplay.jsx      # Displays image with effects
│   │   ├── VoiceVisualizer.jsx   # Animated voice wave bars
│   │   └── ConversationTimer.jsx # 1-minute countdown timer
│   ├── App.jsx                    # Main application component
│   ├── App.css                    # Styling and animations
│   └── main.jsx                   # React entry point
├── server/
│   ├── server.js                  # Express + WebSocket server
│   ├── package.json               # Backend dependencies
│   └── .env.example               # Environment template
├── public/
│   └── conversation-image.png     # Underwater scene image
├── index.html                     # HTML entry point
├── vite.config.js                 # Vite configuration
└── package.json                   # Frontend dependencies
```

## 🎨 Features Breakdown

### Voice Conversation
- Real-time bidirectional audio streaming
- Automatic speech detection (VAD)
- Natural conversation flow with turn-taking
- Child-friendly AI personality

### Visual Effects (Tool Calling)
The AI can trigger three visual effects:
- **Zoom**: Focuses on specific details in the image
- **Rotate**: Adds playful movement
- **Sparkle**: Adds magical sparkles for excitement

### Timer & Progress
- 60-second countdown timer
- Visual progress bar
- Automatic conversation end

### Responsive Design
- Works on desktop, tablet, and mobile
- Adaptive layouts
- Touch-friendly controls

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite
- **Backend**: Node.js, Express, WebSocket (ws)
- **AI**: OpenAI Realtime API (GPT-4o)
- **Styling**: Vanilla CSS with modern features
- **Audio**: Web Audio API

## 🔧 Configuration

### AI System Prompt
The AI is configured to:
- Be enthusiastic and child-friendly
- Ask open-ended questions
- Share interesting ocean facts
- Encourage imagination
- Use tool calling for interactivity
- Keep responses short (2-3 sentences)

### Conversation Duration
Default: 60 seconds (configurable in `App.jsx`)

### Voice Settings
- Voice: "alloy" (OpenAI voice)
- Format: PCM16
- Turn detection: Server VAD

## 📝 Environment Variables

Create a `.env` file in the `server` directory:

```env
OPENAI_API_KEY=your_openai_api_key_here
```

## 🐛 Troubleshooting

### "Server Not Connected"
- Ensure the backend server is running on port 3001
- Check that no other service is using port 3001

### "Failed to access microphone"
- Allow microphone permissions in your browser
- Check browser console for specific errors
- Ensure you're using HTTPS or localhost

### "OpenAI API key not configured"
- Verify `.env` file exists in `server` directory
- Check that `OPENAI_API_KEY` is set correctly
- Restart the server after adding the key

### No audio output
- Check browser audio permissions
- Ensure speakers/headphones are working
- Check browser console for audio errors

## 🎯 Usage Tips

1. **For Best Results**:
   - Use headphones to prevent echo
   - Speak clearly and at a normal pace
   - Wait for the AI to finish speaking before responding

2. **Conversation Ideas**:
   - Ask about specific animals in the image
   - Wonder what's in the treasure chest
   - Talk about colors and details
   - Share what you like about the scene

3. **Watch for Effects**:
   - The AI will trigger visual effects during the conversation
   - Effects enhance the storytelling experience

## 📄 License

This project is for educational and demonstration purposes.

## 🙏 Acknowledgments

- OpenAI for the Realtime API
- React and Vite teams
- Google Fonts (Fredoka, Outfit)
