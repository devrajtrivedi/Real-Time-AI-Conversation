import React from 'react';
import PropTypes from 'prop-types';

const ImageDisplay = ({ effect }) => {
    return (
        <div className={`image-display ${effect}`}>
            <img
                src="/conversation-image.png"
                alt="Magical underwater scene with friendly sea creatures"
            />
        </div>
    );
};

ImageDisplay.propTypes = {
    effect: PropTypes.string
};

ImageDisplay.defaultProps = {
    effect: ''
};

export default ImageDisplay;
