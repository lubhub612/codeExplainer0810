// src/App.js
import React, { useState, useEffect, useRef, useCallback } from 'react';
import languageDetector from './services/languageDetection';
import CodeInput from './components/CodeInput';
import CodeExplanation from './components/CodeExplanation';
import Loader from './components/Loader';
import { useTheme } from './contexts/ThemeContext';
import ThemeToggle from './components/ThemeToggle';
import { useKeyboardShortcuts } from './contexts/KeyboardShortcutContext';
import { CodeExamplesLibrary } from './components/CodeExamplesLibrary';
import { ExportOptions } from './components/ExportOptions';
import './styles/App.css';
import './styles/ThemeApp.css';



const App = () => {
  const [code, setCode] = useState('');
  const [explanations, setExplanations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showExamples, setShowExamples] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState('auto');
  const [filename, setFilename] = useState(''); 
  const { isDarkMode } = useTheme();
  const { registerShortcut, unregisterShortcut } = useKeyboardShortcuts();
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  // Register keyboard shortcuts
  useEffect(() => {
    // Ctrl/Cmd + Enter: Explain code
    registerShortcut('ctrl+enter', () => {
      if (code.trim() && !isLoading) {
        handleExplainCode(code);
      }
    }, 'Explain the current code');

    // Ctrl/Cmd + S: Focus code input
    registerShortcut('ctrl+s', () => {
      if (textareaRef.current) {
        textareaRef.current.focus();
      }
    }, 'Focus code editor');

    // Ctrl/Cmd + K: Clear code
    registerShortcut('ctrl+k', () => {
      handleClearCode();
    }, 'Clear code editor');

    // Ctrl/Cmd + O: Upload file
    registerShortcut('ctrl+o', () => {
      if (fileInputRef.current && !isLoading) {
        fileInputRef.current.click();
      }
    }, 'Upload code file');

    // Ctrl/Cmd + ?: Show shortcuts
    registerShortcut('ctrl+?', () => {
      setShowShortcuts(prev => !prev);
    }, 'Show keyboard shortcuts');

    // Escape: Close shortcuts modal or clear error
    registerShortcut('escape', () => {
      setShowShortcuts(false);
      setError('');
    }, 'Close modal or clear error');

    // Ctrl/Cmd + E: Show examples library
    registerShortcut('ctrl+e', () => {
      setShowExamples(true);
    }, 'Open code examples library');

    // Ctrl/Cmd + Shift + E: Export explanations
    registerShortcut('ctrl+shift+e', () => {
      if (explanations.length > 0) {
        setShowExport(true);
      }
    }, 'Export code explanations');

    // Cleanup shortcuts on unmount
    return () => {
      unregisterShortcut('ctrl+enter');
      unregisterShortcut('ctrl+s');
      unregisterShortcut('ctrl+k');
      unregisterShortcut('ctrl+o');
      unregisterShortcut('ctrl+?');
      unregisterShortcut('ctrl+e');
      unregisterShortcut('ctrl+shift+e');
      unregisterShortcut('escape');
    };
  }, [registerShortcut, unregisterShortcut, code, isLoading, explanations]);

  const handleExplainCode = async (codeToExplain) => {
    if (!codeToExplain.trim()) {
      setError('Please enter some code to explain');
      return;
    }

    setIsLoading(true);
    setError('');
    
    try {
      const detectedLanguage = languageDetector.detectLanguage(codeToExplain);
      const mockExplanations = await simulateAIExplanation(codeToExplain, detectedLanguage);
      setExplanations(mockExplanations);
    } catch (err) {
      setError('Failed to generate explanations. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearCode = () => {
    setCode('');
    setExplanations([]);
    setError('');
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const handleExampleSelect = (exampleCode, language) => {
    setCode(exampleCode);
    setExplanations([]);
    setError('');
    setCurrentLanguage(language);
    
    // Auto-detect and set language
    const detectedLang = languageDetector.detectLanguage(exampleCode);
    if (detectedLang !== 'auto') {
      // You might want to set the language in your CodeInput component
      // This would require passing the language state up or using context
    }
    
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const handleFileUpload = (file, fileContent) => {
    setFilename(file.name);
    setCode(fileContent);
    
    // Auto-detect language from filename
    const detectedLang = languageDetector.detectLanguage(fileContent, file.name);
    setCurrentLanguage(detectedLang);
  };

  const getFileExtension = (lang) => {
    const extensions = {
      javascript: 'js',
      python: 'py',
      java: 'java',
      cpp: 'cpp',
      html: 'html',
      css: 'css',
      php: 'php',
      ruby: 'rb',
      go: 'go',
      rust: 'rs'
    };
    return extensions[lang] || 'txt';
  };

  const simulateAIExplanation = async (code) => {
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const lines = code.split('\n');
    return lines.map((line, index) => ({
      lineNumber: index + 1,
      code: line,
      explanation: generateMockExplanation(line, index)
    }));
  };

  const generateMockExplanation = (line, index) => {
    const explanations = [
      "This line imports the React library",
      "This defines a functional component",
      "This line declares a state variable",
      "This is a function declaration",
      "This handles user input events",
      "This line returns JSX for rendering",
      "This is a conditional rendering statement",
      "This maps over an array of items",
      "This is an event handler function",
      "This updates the component state"
    ];
    return explanations[index % explanations.length] || "This line performs an important operation";
  };

  return (
    <div className={`app ${isDarkMode ? 'dark' : 'light'}`}>
      <header className="app-header">
        <div className="header-content">
          <div className="header-title">
            <h1>🤖 Code Explainer</h1>
            <p>Paste your code and get AI-powered line-by-line explanations</p>
          </div>
          <div className="header-actions">
            <button 
              className={`btn btn-examples ${isDarkMode ? 'dark' : 'light'}`}
              onClick={() => setShowExamples(true)}
              title="Code Examples (Ctrl+E)"
            >
              <span>📚</span>
              Examples
            </button>
            {explanations.length > 0 && (
              <button 
                className={`btn btn-export ${isDarkMode ? 'dark' : 'light'}`}
                onClick={() => setShowExport(true)}
                title="Export Explanations (Ctrl+Shift+E)"
              >
                <span>📤</span>
                Export
              </button>
            )}
            <ThemeToggle />
            <button 
              className={`btn btn-help ${isDarkMode ? 'dark' : 'light'}`}
              onClick={() => setShowShortcuts(true)}
              title="Keyboard Shortcuts (Ctrl+?)"
            >
              <span>⌨️</span>
              Shortcuts
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">
        <div className="container">
          {error && (
            <div className={`error-message ${isDarkMode ? 'dark' : 'light'}`}>
              <span>{error}</span>
              <button 
                className="close-error"
                onClick={() => setError('')}
                title="Close (Esc)"
              >
                ×
              </button>
            </div>
          )}

          {isLoading && <Loader />}

          <div className="content-wrapper">
            <div className="input-section">
              <CodeInput 
                code={code}
                onCodeChange={setCode}
                onExplain={handleExplainCode}
                isLoading={isLoading}
                textareaRef={textareaRef}
                fileInputRef={fileInputRef}
                onClear={handleClearCode}
                onShowExamples={() => setShowExamples(true)}
                onFileUpload={handleFileUpload}
                filename={filename}
                currentLanguage={currentLanguage}
                onLanguageChange={setCurrentLanguage}
              />
            </div>
            
            <div className="explanation-section">
              {!isLoading && explanations.length > 0 && (
                <>
                  <div className="explanation-actions">
                    <button 
                      className={`btn btn-export-sm ${isDarkMode ? 'dark' : 'light'}`}
                      onClick={() => setShowExport(true)}
                      title="Export Explanations"
                    >
                      <span>📤</span>
                      Export
                    </button>
                  </div>
                  <CodeExplanation explanations={explanations} />
                </>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Keyboard Shortcuts Modal */}
      {showShortcuts && (
        <KeyboardShortcutsModal 
          onClose={() => setShowShortcuts(false)}
          isDarkMode={isDarkMode}
        />
      )}

      {showExamples && (
        <CodeExamplesLibrary
          onSelectExample={handleExampleSelect}
          isOpen={showExamples}
          onClose={() => setShowExamples(false)}
        />
      )}

      {/* Export Options Modal */}
      {showExport && (
        <ExportOptions
          code={code}
          explanations={explanations}
          language={currentLanguage}
          filename={filename}
          isOpen={showExport}
          onClose={() => setShowExport(false)}
        />
      )}
    </div>
  );
}

const KeyboardShortcutsModal = ({ onClose, isDarkMode }) => {
  const { shortcuts : contextShortcuts } = useKeyboardShortcuts();

  const shortcuts = contextShortcuts.length > 0 
    ? contextShortcuts 
    : [
        { key: 'ctrl+enter', description: 'Explain the current code' },
        { key: 'ctrl+s', description: 'Focus code editor' },
        { key: 'ctrl+k', description: 'Clear code editor' },
        { key: 'ctrl+o', description: 'Upload code file' },
        { key: 'ctrl+shift+e', description: 'Export code explanations' },
        { key: 'ctrl+e', description: 'Open code examples library' },
        { key: 'ctrl+?', description: 'Show keyboard shortcuts' },
        { key: 'escape', description: 'Close modal or clear error' }
      ];

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  return (
    <div className={`modal-overlay ${isDarkMode ? 'dark' : 'light'}`}>
      <div className={`shortcuts-modal ${isDarkMode ? 'dark' : 'light'}`}>
        <div className="modal-header">
          <h2>⌨️ Keyboard Shortcuts</h2>
          <button 
            className="close-modal"
            onClick={onClose}
            title="Close (Esc)"
          >
            ×
          </button>
        </div>
        
        <div className="shortcuts-list">
          {shortcuts.map((shortcut, index) => (
            <div key={index} className="shortcut-item">
              <span className="shortcut-keys">
                {shortcut.key.split('+').map((key, i) => (
                  <kbd key={i} className="key">{key}</kbd>
                ))}
              </span>
              <span className="shortcut-description">{shortcut.description}</span>
            </div>
          ))}
        </div>
        
        <div className="modal-footer">
          <button 
            className={`btn btn-primary ${isDarkMode ? 'dark' : 'light'}`}
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;