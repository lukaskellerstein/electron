import React, { useEffect } from 'react';
import { AppProvider, useApp } from './contexts/AppContext';
import eventBus from './utils/EventBus';
import ControlPanel from './components/ControlPanel';
import MessageSender from './components/MessageSender';
import MessageDisplay from './components/MessageDisplay';
import NotificationToast from './components/NotificationToast';
import './App.css';

const AppContent = () => {
  const { addMessage, globalState } = useApp();

  // Listen to Event Bus for messages
  useEffect(() => {
    const unsubscribe = eventBus.on('send-message', (message) => {
      addMessage(message);
    });

    return unsubscribe;
  }, [addMessage]);

  return (
    <div className="app">
      <header className="app-header">
        <h1>⚛️ React Communication Hub</h1>
        <p className="subtitle">Demonstrating Context API, Event Bus, and Component Communication</p>
        <div className="stats-bar">
          <div className="stat">
            <span className="stat-label">Total Messages:</span>
            <span className="stat-value">{globalState.messageCount}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Active Filter:</span>
            <span className="stat-value">{globalState.filter}</span>
          </div>
        </div>
      </header>

      <div className="app-content">
        <div className="left-column">
          <ControlPanel />
          <MessageSender />
        </div>

        <div className="right-column">
          <MessageDisplay />
        </div>
      </div>

      <NotificationToast />
    </div>
  );
};

const App = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;
