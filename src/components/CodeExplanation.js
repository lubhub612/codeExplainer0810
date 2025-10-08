// src/components/CodeExplanation.js
import React, { useState, useEffect, useRef, useCallback } from 'react';
import LineExplanation from './LineExplanation';
import { useTheme } from '../contexts/ThemeContext';

 const CodeExplanation = ({ explanations }) => {
  const [expandedAll, setExpandedAll] = useState(true);
  const [showOnlyCode, setShowOnlyCode] = useState(false);
  const { isDarkMode } = useTheme();
  
  // Refs for synchronized scrolling
  const lineNumbersRef = useRef(null);
  const contentRef = useRef(null);

  const toggleAllExplanations = () => {
    setExpandedAll(!expandedAll);
  };

  const toggleCodeOnly = () => {
    setShowOnlyCode(!showOnlyCode);
  };

  // Handle synchronized scrolling between line numbers and content
  const handleContentScroll = useCallback((e) => {
    if (lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = e.target.scrollTop;
    }
  }, []);

  // Initialize scroll synchronization
  useEffect(() => {
    const contentElement = contentRef.current;
    if (contentElement) {
      contentElement.addEventListener('scroll', handleContentScroll);
      return () => {
        contentElement.removeEventListener('scroll', handleContentScroll);
      };
    }
  }, [handleContentScroll]);

  const nonEmptyLines = explanations.filter(item => item.code.trim() !== '');
  const totalLines = explanations.length;
  const codeLines = nonEmptyLines.length;
  const emptyLines = totalLines - codeLines;

  return (
    <div className={`code-explanation-container ${isDarkMode ? 'dark' : 'light'}`}>
      <div className="explanation-header">
        <div className="header-main">
          <h2>Line-by-Line Explanation</h2>
          <span className="total-lines">
            {totalLines} line{totalLines !== 1 ? 's' : ''} • {codeLines} code • {emptyLines} empty
          </span>
        </div>
        
        <div className="header-controls">
          <button 
            onClick={toggleCodeOnly}
            className={`btn btn-control ${showOnlyCode ? 'active' : ''}`}
            title="Toggle code-only view"
          >
            <span>{showOnlyCode ? '📖' : '📝'}</span>
            {showOnlyCode ? 'Show Explanations' : 'Code Only'}
          </button>
          
          <button 
            onClick={toggleAllExplanations}
            className={`btn btn-control ${expandedAll ? 'active' : ''}`}
            title="Expand/Collapse all explanations"
          >
            <span>{expandedAll ? '📂' : '📁'}</span>
            {expandedAll ? 'Collapse All' : 'Expand All'}
          </button>
        </div>
      </div>
      
      <div className="explanation-content-wrapper">
        <div 
          ref={lineNumbersRef}
          className="line-numbers-output"
        >
          {explanations.map((item, index) => (
            <div 
              key={index} 
              className="line-number-output"
              data-line-number={item.lineNumber}
            >
              {item.lineNumber}
            </div>
          ))}
        </div>
        
        <div 
          ref={contentRef}
          className="code-and-explanations"
          style={{ 
            maxHeight: '400px', 
            overflowY: 'auto',
            overflowX: 'auto'
          }}
        >
          {explanations.map((item, index) => (
            <LineExplanation
              key={index}
              lineNumber={item.lineNumber}
              code={item.code}
              explanation={item.explanation}
              isEven={index % 2 === 0}
              defaultExpanded={expandedAll}
              showExplanation={!showOnlyCode}
            />
          ))}
        </div>
      </div>
    </div>
  );
};



export default CodeExplanation;