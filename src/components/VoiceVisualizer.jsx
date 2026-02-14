import React from 'react';
import PropTypes from 'prop-types';

const VoiceVisualizer = ({ isActive, status }) => {
    const bars = Array.from({ length: 12 }, (_, i) => i);

    return (
        <div className="card">
            <div className="voice-visualizer">
                {bars.map((bar) => (
                    <div
                        key={bar}
                        className={`wave-bar ${isActive ? 'active' : ''}`}
                        style={{
                            height: isActive ? '20px' : '10px',
                            animationDelay: `${bar * 0.1}s`
                        }}
                    />
                ))}
            </div>
            <div className={`status-text ${status}`}>
                {status === 'listening' && '🎤 Listening...'}
                {status === 'speaking' && '🗣️ AI is speaking...'}
                {status === 'idle' && '💬 Ready to chat!'}
                {status === 'connecting' && '🔄 Connecting...'}
            </div>
        </div>
    );
};

VoiceVisualizer.propTypes = {
    isActive: PropTypes.bool,
    status: PropTypes.string
};

VoiceVisualizer.defaultProps = {
    isActive: false,
    status: 'idle'
};

export default VoiceVisualizer;
