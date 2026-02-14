import React from 'react';
import PropTypes from 'prop-types';

const ConversationTimer = ({ timeRemaining, totalTime }) => {
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    const progress = ((totalTime - timeRemaining) / totalTime) * 100;

    return (
        <div className="card timer-container">
            <div className="timer-display">
                {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </div>
            <div className="timer-label">Time Remaining</div>
            <div className="progress-bar">
                <div
                    className="progress-fill"
                    style={{ width: `${progress}%` }}
                />
            </div>
        </div>
    );
};

ConversationTimer.propTypes = {
    timeRemaining: PropTypes.number.isRequired,
    totalTime: PropTypes.number.isRequired
};

export default ConversationTimer;
