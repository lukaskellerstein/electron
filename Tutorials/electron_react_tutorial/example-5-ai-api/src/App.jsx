import React, { useState, useEffect } from 'react';
import { useAIService } from './hooks/useAIService';
import { ChatInterface } from './components/ChatInterface';
import './App.css';

function App() {
  const [apiKey, setApiKey] = useState('');
  const [showApiKeyInput, setShowApiKeyInput] = useState(true);
  const service = useAIService();

  useEffect(() => {
    if (service.isInitialized) {
      setShowApiKeyInput(false);
    }
  }, [service.isInitialized]);

  const handleInitialize = async () => {
    if (apiKey.trim()) {
      await service.initialize(apiKey);
    }
  };

  if (!service.isHealthy) {
    return (
      <div className="loading-screen">
        <div className="loading-content">
          <h2>Connecting to AI Service...</h2>
          <div className="spinner"></div>
          {service.error && (
            <p className="error-text">{service.error}</p>
          )}
        </div>
      </div>
    );
  }

  if (showApiKeyInput || !service.isInitialized) {
    return (
      <div className="api-key-screen">
        <div className="api-key-form">
          <h1>Claude AI Service</h1>
          <p>Running in separate API process</p>

          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-ant-..."
            onKeyPress={(e) => e.key === 'Enter' && handleInitialize()}
          />

          <button onClick={handleInitialize} disabled={!apiKey.trim()}>
            Initialize Service
          </button>

          <div className="info">
            <p>🔒 API communication via local HTTP server (port 3001)</p>
            <p>📝 Get your API key from: <a href="https://console.anthropic.com/" target="_blank" rel="noopener noreferrer">console.anthropic.com</a></p>
          </div>

          {service.error && (
            <div className="error-banner">{service.error}</div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <ChatInterface agent={service} />
    </div>
  );
}

export default App;
