import React, { useState, useEffect, useRef } from 'react';
import ImageDisplay from './components/ImageDisplay';
import VoiceVisualizer from './components/VoiceVisualizer';
import ConversationTimer from './components/ConversationTimer';
import './App.css';

const CONVERSATION_DURATION = 60; // 60 seconds = 1 minute
const WS_URL = 'ws://localhost:3001';

function App() {
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [conversationStatus, setConversationStatus] = useState('idle');
  const [timeRemaining, setTimeRemaining] = useState(CONVERSATION_DURATION);
  const [isConversationActive, setIsConversationActive] = useState(false);
  const [imageEffect, setImageEffect] = useState('');
  const [error, setError] = useState('');

  const wsRef = useRef(null);
  const audioContextRef = useRef(null);
  const timerRef = useRef(null);
  const mediaStreamRef = useRef(null);

  // Initialize WebSocket connection
  const connectWebSocket = () => {
    try {
      setConnectionStatus('connecting');
      setError('');

      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('WebSocket connected');
        setConnectionStatus('connected');
      };

      ws.onmessage = async (event) => {
        try {
          const data = JSON.parse(event.data);
          handleServerMessage(data);
        } catch (err) {
          console.error('Error parsing message:', err);
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setError('Connection error. Please check if the server is running.');
        setConnectionStatus('error');
      };

      ws.onclose = () => {
        console.log('WebSocket disconnected');
        setConnectionStatus('disconnected');
        stopConversation();
      };
    } catch (err) {
      console.error('Error connecting:', err);
      setError('Failed to connect to server');
      setConnectionStatus('error');
    }
  };

  // Handle messages from server
  const handleServerMessage = (data) => {
    console.log('Received:', data);

    switch (data.type) {
      case 'session.created':
        console.log('Session created');
        break;

      case 'conversation.item.created':
        if (data.item?.role === 'assistant') {
          setConversationStatus('speaking');
        }
        break;

      case 'response.audio.delta':
        // Play audio chunk
        if (data.delta) {
          playAudioChunk(data.delta);
        }
        break;

      case 'response.done':
        setConversationStatus('listening');
        break;

      case 'function_call':
        // Handle tool/function calls from AI
        handleFunctionCall(data.function_name, data.arguments);
        break;

      case 'input_audio_buffer.speech_started':
        setConversationStatus('listening');
        break;

      case 'input_audio_buffer.speech_stopped':
        setConversationStatus('processing');
        break;

      default:
        break;
    }
  };

  // Handle AI function calls (tool calling)
  const handleFunctionCall = (functionName, args) => {
    console.log('Function call:', functionName, args);

    if (functionName === 'changeImageEffect') {
      const effect = args?.effect || 'sparkle';
      setImageEffect(effect);

      // Clear effect after animation
      setTimeout(() => {
        setImageEffect('');
      }, 2000);
    }
  };

  // Play audio chunk from AI
  const playAudioChunk = async (base64Audio) => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }

      const audioContext = audioContextRef.current;
      const binaryString = atob(base64Audio);
      const bytes = new Uint8Array(binaryString.length);

      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      const audioBuffer = await audioContext.decodeAudioData(bytes.buffer);
      const source = audioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContext.destination);
      source.start();
    } catch (err) {
      console.error('Error playing audio:', err);
    }
  };

  // Start conversation
  const startConversation = async () => {
    try {
      setError('');

      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      // Connect WebSocket if not connected
      if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
        connectWebSocket();
        // Wait for connection
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }

      // Start conversation
      setIsConversationActive(true);
      setTimeRemaining(CONVERSATION_DURATION);
      setConversationStatus('speaking');

      // Send start event to server
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({
          type: 'start_conversation'
        }));
      }

      // Start timer
      startTimer();

      // Start capturing audio
      startAudioCapture(stream);
    } catch (err) {
      console.error('Error starting conversation:', err);
      setError('Failed to access microphone. Please allow microphone access.');
    }
  };

  // Start timer countdown
  const startTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    timerRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          stopConversation();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Start capturing audio from microphone
  const startAudioCapture = (stream) => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }

      const audioContext = audioContextRef.current;
      const source = audioContext.createMediaStreamSource(stream);
      const processor = audioContext.createScriptProcessor(4096, 1, 1);

      source.connect(processor);
      processor.connect(audioContext.destination);

      processor.onaudioprocess = (e) => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          const inputData = e.inputBuffer.getChannelData(0);
          const pcm16 = convertFloat32ToInt16(inputData);
          const base64Audio = arrayBufferToBase64(pcm16.buffer);

          wsRef.current.send(JSON.stringify({
            type: 'input_audio_buffer.append',
            audio: base64Audio
          }));
        }
      };
    } catch (err) {
      console.error('Error capturing audio:', err);
    }
  };

  // Convert Float32Array to Int16Array
  const convertFloat32ToInt16 = (float32Array) => {
    const int16Array = new Int16Array(float32Array.length);
    for (let i = 0; i < float32Array.length; i++) {
      const s = Math.max(-1, Math.min(1, float32Array[i]));
      int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    return int16Array;
  };

  // Convert ArrayBuffer to Base64
  const arrayBufferToBase64 = (buffer) => {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  // Stop conversation
  const stopConversation = () => {
    setIsConversationActive(false);
    setConversationStatus('idle');

    // Clear timer
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    // Stop media stream
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }

    // Send stop event to server
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'stop_conversation'
      }));
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopConversation();
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  return (
    <div className="app">
      <header className="header">
        <h1>🌊 AI Conversation Adventure</h1>
        <p>Talk with AI about this magical underwater world!</p>
      </header>

      <div className="main-container">
        <div className="image-section">
          <div className="card">
            <ImageDisplay effect={imageEffect} />
          </div>

          {connectionStatus === 'disconnected' && (
            <div className="info-box">
              <h3>📡 Server Not Connected</h3>
              <p>Please start the backend server first:</p>
              <code style={{ display: 'block', marginTop: '0.5rem', padding: '0.5rem', background: 'rgba(0,0,0,0.2)', borderRadius: '4px' }}>
                cd server && npm install && npm start
              </code>
            </div>
          )}
        </div>

        <div className="interaction-section">
          <ConversationTimer
            timeRemaining={timeRemaining}
            totalTime={CONVERSATION_DURATION}
          />

          <VoiceVisualizer
            isActive={isConversationActive && conversationStatus === 'speaking'}
            status={isConversationActive ? conversationStatus : connectionStatus}
          />

          <div className="card">
            <div className="controls">
              {!isConversationActive ? (
                <button
                  className="btn btn-primary"
                  onClick={startConversation}
                  disabled={connectionStatus !== 'connected'}
                >
                  🎤 Start Conversation
                </button>
              ) : (
                <button
                  className="btn btn-secondary"
                  onClick={stopConversation}
                >
                  ⏹️ Stop Conversation
                </button>
              )}

              {connectionStatus === 'disconnected' && (
                <button
                  className="btn btn-primary"
                  onClick={connectWebSocket}
                >
                  🔄 Connect to Server
                </button>
              )}
            </div>

            {error && (
              <div className="error-message">
                ⚠️ {error}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
