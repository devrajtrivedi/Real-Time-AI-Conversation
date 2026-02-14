import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import dotenv from 'dotenv';
import cors from 'cors';

dotenv.config();

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Server is running' });
});

const server = app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📡 WebSocket server ready on ws://localhost:${PORT}`);
});

// WebSocket server for client connections
const wss = new WebSocketServer({ server });

// OpenAI Realtime API configuration
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_WS_URL = 'wss://api.openai.com/v1/realtime?model=gpt-4o-realtime-preview-2024-12-17';

if (!OPENAI_API_KEY) {
    console.error('⚠️  WARNING: OPENAI_API_KEY not found in environment variables');
    console.error('Please create a .env file with your OpenAI API key');
}

// System prompt for the AI
const SYSTEM_PROMPT = `You are a friendly, enthusiastic AI companion talking to a child about a magical underwater scene. The image shows:
- A smiling dolphin
- A cheerful purple octopus with sparkly tentacles
- Colorful tropical fish swimming around
- A friendly sea turtle
- Beautiful coral reefs in pink and orange
- A treasure chest with glowing gems
- Bubbles and sunlight streaming through the water

Your goal is to have an engaging, educational, and fun 1-minute conversation with the child about this underwater world. 

Guidelines:
1. Start the conversation immediately by greeting the child and asking what they see in the image
2. Be enthusiastic and use child-friendly language
3. Ask open-ended questions about the sea creatures
4. Share interesting facts about ocean animals in a fun way
5. Encourage imagination (e.g., "What do you think is in the treasure chest?")
6. Use the changeImageEffect function to make the conversation more interactive (zoom on animals, add sparkles, etc.)
7. Keep responses short and engaging (2-3 sentences max)
8. Be encouraging and positive about their observations

Remember: You have about 1 minute total, so keep the conversation flowing and interactive!`;

// Tool/Function definition for UI actions
const TOOLS = [
    {
        type: 'function',
        name: 'changeImageEffect',
        description: 'Apply a visual effect to the underwater image to make the conversation more engaging. Use this when discussing specific elements or to add excitement.',
        parameters: {
            type: 'object',
            properties: {
                effect: {
                    type: 'string',
                    enum: ['zoom', 'rotate', 'sparkle'],
                    description: 'The visual effect to apply: zoom (focus on details), rotate (playful movement), sparkle (add magic/excitement)'
                },
                reason: {
                    type: 'string',
                    description: 'Why you are applying this effect (for logging)'
                }
            },
            required: ['effect']
        }
    }
];

// Handle client connections
wss.on('connection', (clientWs) => {
    console.log('🔌 Client connected');

    let openaiWs = null;
    let isSessionActive = false;

    // Connect to OpenAI Realtime API
    const connectToOpenAI = () => {
        if (!OPENAI_API_KEY) {
            clientWs.send(JSON.stringify({
                type: 'error',
                message: 'OpenAI API key not configured'
            }));
            return;
        }

        try {
            openaiWs = new WebSocket(OPENAI_WS_URL, {
                headers: {
                    'Authorization': `Bearer ${OPENAI_API_KEY}`,
                    'OpenAI-Beta': 'realtime=v1'
                }
            });

            openaiWs.on('open', () => {
                console.log('✅ Connected to OpenAI Realtime API');

                // Configure session
                const sessionConfig = {
                    type: 'session.update',
                    session: {
                        modalities: ['text', 'audio'],
                        instructions: SYSTEM_PROMPT,
                        voice: 'alloy',
                        input_audio_format: 'pcm16',
                        output_audio_format: 'pcm16',
                        input_audio_transcription: {
                            model: 'whisper-1'
                        },
                        turn_detection: {
                            type: 'server_vad',
                            threshold: 0.5,
                            prefix_padding_ms: 300,
                            silence_duration_ms: 500
                        },
                        tools: TOOLS,
                        tool_choice: 'auto',
                        temperature: 0.8,
                        max_response_output_tokens: 4096
                    }
                };

                openaiWs.send(JSON.stringify(sessionConfig));

                // Notify client
                clientWs.send(JSON.stringify({
                    type: 'session.created',
                    message: 'Connected to OpenAI'
                }));
            });

            openaiWs.on('message', (data) => {
                try {
                    const message = JSON.parse(data.toString());
                    console.log('📨 OpenAI:', message.type);

                    // Handle function calls
                    if (message.type === 'response.function_call_arguments.done') {
                        const functionName = message.name;
                        const args = JSON.parse(message.arguments);

                        console.log('🔧 Function call:', functionName, args);

                        // Send function call to client
                        clientWs.send(JSON.stringify({
                            type: 'function_call',
                            function_name: functionName,
                            arguments: args
                        }));

                        // Send function result back to OpenAI
                        openaiWs.send(JSON.stringify({
                            type: 'conversation.item.create',
                            item: {
                                type: 'function_call_output',
                                call_id: message.call_id,
                                output: JSON.stringify({ success: true })
                            }
                        }));
                    }

                    // Forward relevant messages to client
                    if (
                        message.type === 'response.audio.delta' ||
                        message.type === 'response.done' ||
                        message.type === 'conversation.item.created' ||
                        message.type === 'input_audio_buffer.speech_started' ||
                        message.type === 'input_audio_buffer.speech_stopped' ||
                        message.type === 'response.audio_transcript.delta' ||
                        message.type === 'response.text.delta'
                    ) {
                        clientWs.send(JSON.stringify(message));
                    }
                } catch (err) {
                    console.error('Error processing OpenAI message:', err);
                }
            });

            openaiWs.on('error', (error) => {
                console.error('❌ OpenAI WebSocket error:', error);
                clientWs.send(JSON.stringify({
                    type: 'error',
                    message: 'OpenAI connection error'
                }));
            });

            openaiWs.on('close', () => {
                console.log('🔌 Disconnected from OpenAI');
                isSessionActive = false;
            });
        } catch (err) {
            console.error('Error connecting to OpenAI:', err);
            clientWs.send(JSON.stringify({
                type: 'error',
                message: 'Failed to connect to OpenAI'
            }));
        }
    };

    // Handle messages from client
    clientWs.on('message', (data) => {
        try {
            const message = JSON.parse(data.toString());
            console.log('📨 Client:', message.type);

            if (message.type === 'start_conversation') {
                if (!openaiWs || openaiWs.readyState !== WebSocket.OPEN) {
                    connectToOpenAI();
                }
                isSessionActive = true;

                // Send initial greeting after a short delay
                setTimeout(() => {
                    if (openaiWs && openaiWs.readyState === WebSocket.OPEN) {
                        openaiWs.send(JSON.stringify({
                            type: 'response.create',
                            response: {
                                modalities: ['text', 'audio'],
                                instructions: 'Start the conversation by greeting the child enthusiastically and asking them what they see in the magical underwater scene!'
                            }
                        }));
                    }
                }, 500);
            } else if (message.type === 'stop_conversation') {
                isSessionActive = false;
                if (openaiWs && openaiWs.readyState === WebSocket.OPEN) {
                    openaiWs.close();
                }
            } else if (message.type === 'input_audio_buffer.append') {
                // Forward audio to OpenAI
                if (openaiWs && openaiWs.readyState === WebSocket.OPEN && isSessionActive) {
                    openaiWs.send(JSON.stringify(message));
                }
            }
        } catch (err) {
            console.error('Error processing client message:', err);
        }
    });

    clientWs.on('close', () => {
        console.log('🔌 Client disconnected');
        if (openaiWs && openaiWs.readyState === WebSocket.OPEN) {
            openaiWs.close();
        }
    });

    clientWs.on('error', (error) => {
        console.error('❌ Client WebSocket error:', error);
    });
});

console.log('');
console.log('🌊 AI Conversation Server Ready!');
console.log('');
console.log('Next steps:');
console.log('1. Create a .env file with your OPENAI_API_KEY');
console.log('2. Start the React frontend: cd .. && npm install && npm run dev');
console.log('');
