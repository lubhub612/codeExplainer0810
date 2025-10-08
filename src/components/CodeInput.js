// src/components/CodeInput.js
import React, { useState, useEffect, useRef, useCallback } from 'react';
import languageDetector from '../services/languageDetection';
import { useTheme } from '../contexts/ThemeContext';
import { CustomHighlightedCodeBlock } from '../components/CustomHighlightedCodeBlock';
import CustomSyntaxHighlighter from '../services/customSyntaxHighlighter';

const CodeInput = ({ code, 
  onCodeChange, 
  onExplain, 
  isLoading,
  textareaRef,
  fileInputRef,
  onClear,
  onShowExamples,
  onFileUpload,
  filename,
  currentLanguage,
  onLanguageChange }) => {
  const [language, setLanguage] = useState(currentLanguage || 'auto');
  const [detectedLanguage, setDetectedLanguage] = useState('auto');
 // const [filename, setFilename] = useState('');
  const [lineCount, setLineCount] = useState(1);
  const [showHighlighted, setShowHighlighted] = useState(true);
  //const textareaRef = useRef(null);
  const lineNumbersRef = useRef(null);
  //const fileInputRef = useRef(null);
  const { isDarkMode } = useTheme();

  useEffect(() => {
    const lines = code.split('\n');
    const count = lines.length > 0 ? lines.length : 1;
    setLineCount(count);

    // Auto-detect language when code changes
    if (code.trim()) {
      const detected = languageDetector.detectLanguage(code, filename);
      setDetectedLanguage(detected);
      
      // Only auto-switch if language is set to auto-detect
      if (language === 'auto') {
        setLanguage(detected);
        if (onLanguageChange) {
          onLanguageChange(detected);
        }
      }
    } else {
      setDetectedLanguage('auto');
      if (language !== 'auto') {
        setLanguage('auto');
        if (onLanguageChange) {
          onLanguageChange('auto');
        }
      }
    }
  }, [code, filename, language, onLanguageChange]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onExplain(code);
  };

  const handleClear = () => {
    onClear();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      const newCode = code.substring(0, start) + '  ' + code.substring(end);
      onCodeChange(newCode);
      
      setTimeout(() => {
        e.target.selectionStart = e.target.selectionEnd = start + 2;
      }, 0);
    }
  };

  const handleScroll = (e) => {
    if (lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = e.target.scrollTop;
    }
  };

  const handleTextareaClick = () => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const fileContent = event.target.result;
      if (onFileUpload) {
        onFileUpload(file, fileContent);
      } else {
        onCodeChange(fileContent);
      }
      //onFileUpload(file, fileContent);
    };
    reader.readAsText(file);
    
    e.target.value = '';
  };

  const handleLanguageChange = (newLanguage) => {
    setLanguage(newLanguage);
    if (onLanguageChange) {
      onLanguageChange(newLanguage);
    }
   // onLanguageChange(newLanguage);
  };

  const getDisplayLanguage = () => {
    if (language === 'auto' && detectedLanguage !== 'auto') {
      return {
        name: CustomSyntaxHighlighter.getLanguageName(detectedLanguage),
        icon: CustomSyntaxHighlighter.getLanguageIcon(detectedLanguage)
      };
    }
    if (language === 'auto') {
      return { name: 'Auto-detect', icon: '🔍' };
    }
    return {
      name: CustomSyntaxHighlighter.getLanguageName(language),
      icon: CustomSyntaxHighlighter.getLanguageIcon(language)
    };
   /* if (language === 'auto' && detectedLanguage !== 'auto') {
      return languageDetector.getLanguageInfo(detectedLanguage);
    }
    return languageDetector.getLanguageInfo(language); */
  };

  const lines = Array.from({ length: lineCount }, (_, i) => i + 1);
  const displayLangInfo = getDisplayLanguage();
  const effectiveLanguage = language === 'auto' ? detectedLanguage : language;


  return (
    <div className={`code-input-container ${isDarkMode ? 'dark' : 'light'}`}>
      <form onSubmit={handleSubmit} className="code-form">
        <div className="form-header">
          <h2>Enter Your Code</h2>
          <div className="button-group">
            <button 
              type="button" 
              onClick={onShowExamples}
              className="btn btn-examples"
              disabled={isLoading}
              title="Browse Code Examples (Ctrl+E)"
            >
              <span>📚</span>
              Examples
            </button>
            <button 
              type="button" 
              onClick={() => fileInputRef.current?.click()}
              className="btn btn-secondary"
              disabled={isLoading}
            >
              <span>📁</span>
              Upload File
            </button>
            <button 
              type="button" 
              onClick={() => setShowHighlighted(!showHighlighted)}
              className="btn btn-secondary"
              disabled={isLoading}
              title={showHighlighted ? 'Switch to plain text' : 'Switch to syntax highlighting'}
            >
              <span>{showHighlighted ? '📝' : '🎨'}</span>
              {showHighlighted ? 'Plain Text' : 'Syntax Highlight'}
            </button>
            <button 
              type="button" 
              onClick={handleClear}
              className="btn btn-secondary"
              disabled={isLoading}
            >
              <span>🗑️</span>
              Clear
            </button>
            <button 
              type="submit" 
              disabled={isLoading || !code.trim()}
              className="btn btn-primary"
            >
              {isLoading ? (
                <>
                  <span className="loading-dots">⚡</span>
                  Explaining...
                </>
              ) : (
                <>
                  <span>🤖</span>
                  Explain Code
                </>
              )}
            </button>
          </div>
        </div>
        
        <div className="code-editor-container">
          <div className="editor-header">
            <div className="language-selector">
              <select 
                value={language} 
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="language-dropdown"
                disabled={isLoading}
              >
                <option value="auto">🔍 Auto-detect</option>
                {CustomSyntaxHighlighter.getAllSupportedLanguages().map(lang => (
                  <option key={lang} value={lang}>
                    {CustomSyntaxHighlighter.getLanguageIcon(lang)} {CustomSyntaxHighlighter.getLanguageName(lang)}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="detection-info">
              {detectedLanguage !== 'auto' && language === 'auto' && (
                <span className="detected-badge">
                  🔍 Detected: {CustomSyntaxHighlighter.getLanguageName(detectedLanguage)}
                </span>
              )}
              {filename && (
                <span className="filename-badge">
                  📄 {filename}
                </span>
              )}
              <span className="highlight-toggle">
                <label>
                  <input
                    type="checkbox"
                    checked={showHighlighted}
                    onChange={(e) => setShowHighlighted(e.target.checked)}
                    disabled={isLoading}
                  />
                  Syntax Highlighting
                </label>
              </span>
            </div>
          </div>


          {showHighlighted && code ? (
            <div className="highlighted-editor-wrapper">
              <CustomHighlightedCodeBlock
                code={code}
                language={effectiveLanguage}
                lineNumbers={true}
                showCopyButton={false}
                maxHeight="400px"
                editable={true}
                onChange={onCodeChange}
              />
            </div>
          ) : (
          <div className="code-editor-wrapper">
            <div 
              ref={lineNumbersRef}
              className="line-numbers"
              onClick={handleTextareaClick}
            >
              {Array.from({ length: lineCount }, (_, i) => i + 1).map(line => (
                  <div key={line} className="line-number" data-line={line}>
                    {line}
                  </div>
                ))}
            </div>
            
            <textarea
              ref={textareaRef}
                value={code}
                onChange={(e) => onCodeChange(e.target.value)}
                onKeyDown={handleKeyDown}
                onScroll={handleScroll}
                onClick={handleTextareaClick}
                placeholder={`// Paste your code here or upload a file...\n// Language: ${displayLangInfo.name}\n// Supported: ${CustomSyntaxHighlighter.getAllSupportedLanguages().map(lang => CustomSyntaxHighlighter.getLanguageName(lang)).join(', ')}`}
                className="code-textarea"
                rows={15}
                disabled={isLoading}
                spellCheck="false"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off" 
            />
          </div>
          )}
        </div>
        
        <div className="form-footer">
          <div className="stats">
            <div className="stat">
              <span>📊</span>
              <span>{lineCount} line{lineCount !== 1 ? 's' : ''}</span>
            </div>
            <div className="stat">
              <span>📝</span>
              <span>{code.length} characters</span>
            </div>
            <div className="stat">
              <span>{displayLangInfo.icon}</span>
              <span>{displayLangInfo.name}</span>
            </div>
            {code.trim() && (
              <div className="stat">
                <span>🎨</span>
                <span>{showHighlighted ? 'Syntax Highlighted' : 'Plain Text'}</span>
              </div>
            )}
          </div>
          <span className="hint">
            💡 Tip: Toggle syntax highlighting for better code readability. Supports {CustomSyntaxHighlighter.getAllSupportedLanguages().length}+ languages.
          </span>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileUpload}
          accept={CustomSyntaxHighlighter.getAllSupportedLanguages().map(lang => `.${lang}`).join(',') + ',.txt,.md,.json,.yml,.yaml,.xml'}
          style={{ display: 'none' }}
        />
      </form>
    </div>
  );
};


export default CodeInput;