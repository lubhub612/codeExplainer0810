// src/components/LineExplanation.js
import React, { useState, useEffect } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import CustomSyntaxHighlighter from '../services/customSyntaxHighlighter';


const LineExplanation = ({ 
  lineNumber, 
  code, 
  explanation, 
  isEven, 
  defaultExpanded = true,
  showExplanation = true,
  language = 'javascript'
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const { isDarkMode } = useTheme();
  const isEmptyLine = code.trim() === '';

  useEffect(() => {
    setIsExpanded(defaultExpanded);
  }, [defaultExpanded]);

  const toggleExpansion = () => {
    if (!isEmptyLine) {
      setIsExpanded(!isExpanded);
    }
  };

  const getLineType = () => {
    if (isEmptyLine) return 'empty';
    const trimmedCode = code.trim();
    if (trimmedCode.startsWith('//') || trimmedCode.startsWith('/*') || 
        trimmedCode.startsWith('*') || trimmedCode.startsWith('#') ||
        trimmedCode.startsWith('--')) return 'comment';
    if (trimmedCode.includes('function') || trimmedCode.includes('def ') || 
        trimmedCode.includes('class ') || trimmedCode.match(/^\s*(public|private|protected)\s+/)) return 'definition';
    if (trimmedCode.includes('if') || trimmedCode.includes('for') || 
        trimmedCode.includes('while') || trimmedCode.includes('switch')) return 'control';
    return 'code';
  };

  const lineType = getLineType();

  return (
    <div className={`line-output ${isDarkMode ? 'dark' : 'light'} ${isEven ? 'even' : 'odd'} ${isEmptyLine ? 'empty-line' : ''} ${lineType} ${isExpanded ? 'expanded' : 'collapsed'}`}>
      <div 
        className={`line-output-header ${!isEmptyLine ? 'clickable' : ''}`}
        onClick={toggleExpansion}
      >
        <div className="line-type-indicator">
          <span className="line-type-icon">
            {lineTypeIcons[lineType]}
          </span>
        </div>
        
        <div className="code-line-output">
          {isEmptyLine ? (
            <code className="empty-code"> </code>
          ) : (
            <CustomHighlightedCodeInline
              code={code}
              language={language}
              lineType={lineType}
            />
          )}
        </div>
        
        {!isEmptyLine && (
          <div className="line-actions">
            <span className={`toggle-icon ${isExpanded ? 'expanded' : ''}`}>
              {isExpanded ? '▼' : '▶'}
            </span>
          </div>
        )}
      </div>
      
      {showExplanation && !isEmptyLine && isExpanded && explanation && (
        <div className="explanation-panel">
          <div className="explanation-header">
            <span className="explanation-label">
              💡 Explanation
            </span>
            <span className="line-reference">
              Line {lineNumber}
            </span>
          </div>
          <div className="explanation-content">
            {explanation}
          </div>
        </div>
      )}
    </div>
  );
};

// Helper component for inline code highlighting
const CustomHighlightedCodeInline = ({ code, language, lineType }) => {
  const [highlightedCode, setHighlightedCode] = useState('');

  useEffect(() => {
    const highlighted = CustomSyntaxHighlighter.highlight(code, language);
    setHighlightedCode(highlighted);
  }, [code, language]);

  return (
    <code 
      className={`inline-code language-${language} line-type-${lineType}`}
      dangerouslySetInnerHTML={{ __html: highlightedCode }}
    />
  );
};

const lineTypeIcons = {
  empty: '⚪',
  comment: '💬',
  definition: '🔧',
  control: '🔄',
  code: '📄'
};

export default LineExplanation;