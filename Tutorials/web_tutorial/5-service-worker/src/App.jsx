import React, { useState, useEffect } from 'react';
import './App.css';

const App = () => {
  const [swRegistration, setSwRegistration] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [swStatus, setSwStatus] = useState('Not registered');
  const [cacheSize, setCacheSize] = useState(0);
  const [messages, setMessages] = useState([]);
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    registerServiceWorker();
    setupOnlineListener();
  }, []);

  const registerServiceWorker = async () => {
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.register('/service-worker.js');
        console.log('SW registered:', registration);
        setSwRegistration(registration);
        setSwStatus('Registered');

        // Check for updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;

          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              setUpdateAvailable(true);
              addMessage('info', 'New version available!');
            }
          });
        });

        // Listen for messages from SW
        navigator.serviceWorker.addEventListener('message', (event) => {
          console.log('Message from SW:', event.data);
          handleSWMessage(event.data);
        });

        getCacheSize();
      } catch (error) {
        console.error('SW registration failed:', error);
        setSwStatus('Registration failed');
        addMessage('error', 'Service Worker registration failed');
      }
    } else {
      setSwStatus('Not supported');
      addMessage('warning', 'Service Workers not supported');
    }
  };

  const setupOnlineListener = () => {
    window.addEventListener('online', () => {
      setIsOnline(true);
      addMessage('success', 'Back online!');
    });

    window.addEventListener('offline', () => {
      setIsOnline(false);
      addMessage('warning', 'You are offline');
    });
  };

  const handleSWMessage = (data) => {
    if (data.type === 'PONG') {
      addMessage('info', 'SW: ' + data.message);
    } else if (data.type === 'CACHE_CLEARED') {
      addMessage('success', 'Cache cleared successfully');
      setCacheSize(0);
    } else if (data.type === 'CACHE_SIZE') {
      setCacheSize(data.size);
    }
  };

  const addMessage = (type, content) => {
    setMessages(prev => [...prev, {
      id: Date.now(),
      type,
      content,
      timestamp: new Date().toLocaleTimeString()
    }]);
  };

  const sendMessageToSW = () => {
    if (swRegistration && swRegistration.active) {
      swRegistration.active.postMessage({
        type: 'PING',
        message: 'Hello from app'
      });
      addMessage('info', 'Sent PING to Service Worker');
    }
  };

  const clearCache = () => {
    if (swRegistration && swRegistration.active) {
      swRegistration.active.postMessage({
        type: 'CLEAR_CACHE'
      });
      addMessage('info', 'Requesting cache clear...');
    }
  };

  const getCacheSize = () => {
    if (swRegistration && swRegistration.active) {
      swRegistration.active.postMessage({
        type: 'GET_CACHE_SIZE'
      });
    }
  };

  const updateApp = () => {
    if (swRegistration && swRegistration.waiting) {
      swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
      window.location.reload();
    }
  };

  const unregisterSW = async () => {
    if (swRegistration) {
      await swRegistration.unregister();
      setSwStatus('Unregistered');
      addMessage('warning', 'Service Worker unregistered');
      setCacheSize(0);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>📱 Progressive Web App</h1>
        <p className="subtitle">Service Worker Communication Demo</p>

        <div className="status-bar">
          <div className={`status-indicator ${isOnline ? 'online' : 'offline'}`}>
            {isOnline ? '🟢 Online' : '🔴 Offline'}
          </div>
          <div className={`status-indicator ${swStatus === 'Registered' ? 'online' : 'offline'}`}>
            {swStatus === 'Registered' ? '✅ SW Active' : '⚠️ SW ' + swStatus}
          </div>
          <div className="status-indicator">
            📦 Cached: {cacheSize} items
          </div>
        </div>

        {updateAvailable && (
          <div className="update-banner">
            <span>🎉 New version available!</span>
            <button onClick={updateApp}>Update Now</button>
          </div>
        )}
      </header>

      <div className="content">
        <div className="panel control-panel">
          <h2>🎮 Service Worker Controls</h2>

          <div className="control-section">
            <h3>Communication</h3>
            <button onClick={sendMessageToSW}>
              📨 Send Message to SW
            </button>
          </div>

          <div className="control-section">
            <h3>Cache Management</h3>
            <div className="button-row">
              <button onClick={getCacheSize}>
                📊 Get Cache Size
              </button>
              <button onClick={clearCache} className="btn-warning">
                🗑️ Clear Cache
              </button>
            </div>
          </div>

          <div className="control-section">
            <h3>Service Worker</h3>
            <div className="button-row">
              <button onClick={registerServiceWorker} className="btn-success">
                ♻️ Re-register SW
              </button>
              <button onClick={unregisterSW} className="btn-danger">
                ❌ Unregister SW
              </button>
            </div>
          </div>

          <div className="control-section">
            <h3>Network Simulation</h3>
            <p className="help-text">
              Open DevTools → Network tab → Set "Offline" to test offline functionality
            </p>
          </div>
        </div>

        <div className="panel messages-panel">
          <h2>📨 Messages & Events</h2>
          <div className="messages">
            {messages.length === 0 ? (
              <div className="empty-state">
                No messages yet. Interact with controls to see events!
              </div>
            ) : (
              messages.map(msg => (
                <div key={msg.id} className={`message message-${msg.type}`}>
                  <span className="message-time">{msg.timestamp}</span>
                  <span className="message-content">{msg.content}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="panel info-panel">
        <h2>ℹ️ About This PWA</h2>
        <div className="info-grid">
          <div className="info-item">
            <h3>Cache Strategy</h3>
            <p>Cache First with Network Fallback</p>
          </div>
          <div className="info-item">
            <h3>Offline Support</h3>
            <p>Custom offline page and cached resources</p>
          </div>
          <div className="info-item">
            <h3>Updates</h3>
            <p>Automatic update detection with user prompt</p>
          </div>
          <div className="info-item">
            <h3>Communication</h3>
            <p>Bi-directional messaging between app and SW</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
