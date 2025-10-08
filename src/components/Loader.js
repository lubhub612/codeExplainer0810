// src/components/Loader.js
import React from 'react';

const Loader = () => {
  return (
    <div className="loader-container">
      <div className="loader">
        <div className="loader-spinner"></div>
        <p>AI is analyzing your code...</p>
      </div>
    </div>
  );
};

export default Loader;