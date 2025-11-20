import React, { useState } from 'react';
import { useAIAgent } from './hooks/useAIAgent';
import { ChatInterface } from './components/ChatInterface';
import './App.css';

function App() {
  const [apiKey, setApiKey] = useState('');
  const [showApiKeyInput, setShowApiKeyInput] = useState(true);
  const agent = useAIAgent();

  const handleInitialize = () => {
    if (apiKey.trim()) {
      agent.initialize(apiKey);
      setShowApiKeyInput(false);
    }
  };

  if (!agent.isReady) {
    return (
      <div className="loading-screen">
        <div className="loading-content">
          <h2>Initializing AI Agent Worker...</h2>
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  if (showApiKeyInput || !agent.isInitialized) {
    return (
      <div className="api-key-screen">
        <div className="api-key-form">
          <h1>Claude AI Agent</h1>
          <p>Enter your Anthropic API key to get started</p>

          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-ant-..."
            onKeyPress={(e) => e.key === 'Enter' && handleInitialize()}
          />

          <button onClick={handleInitialize} disabled={!apiKey.trim()}>
            Initialize Agent
          </button>

          <div className="info">
            <p>🔒 Your API key is stored locally and never sent to any server except Anthropic.</p>
            <p>📝 Get your API key from: <a href="https://console.anthropic.com/" target="_blank" rel="noopener noreferrer">console.anthropic.com</a></p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <ChatInterface agent={agent} />
    </div>
  );
}

export default App;
