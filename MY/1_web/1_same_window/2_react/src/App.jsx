import { useEffect, useState } from 'react';
import './App.css';

function App() {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    // Subscribe to window messages (equivalent to index.js listener)
    const handleMessage = (ev) => {
      console.log("New message (subscribed from React useEffect - similar to index.js)");
      console.log(ev);

      // Add message to state for display
      setMessages(prev => [...prev, {
        id: Date.now() + Math.random(),
        data: ev.data,
        origin: ev.origin,
        source: 'useEffect listener (message)',
        timestamp: new Date().toLocaleTimeString()
      }]);
    };

    // Subscribe to custom "my-message" events (equivalent to index.js listener)
    const handleMyMessage = (ev) => {
      console.log("New my-message (subscribed from React useEffect - similar to index.js)");
      console.log(ev);

      // Add message to state for display
      setMessages(prev => [...prev, {
        id: Date.now() + Math.random(),
        data: ev.data,
        origin: 'MessageEvent',
        source: 'useEffect listener (my-message)',
        timestamp: new Date().toLocaleTimeString()
      }]);
    };

    // Subscribe to custom "my-custom-message" events (equivalent to index.js listener)
    const handleMyCustomMessage = (ev) => {
      console.log("New my-custom-message (subscribed from React useEffect - similar to index.js)");
      console.log(ev);

      // Add message to state for display
      setMessages(prev => [...prev, {
        id: Date.now() + Math.random(),
        data: ev.detail, // CustomEvent uses 'detail' instead of 'data'
        origin: 'CustomEvent',
        source: 'useEffect listener (my-custom-message)',
        timestamp: new Date().toLocaleTimeString()
      }]);
    };

    window.addEventListener("message", handleMessage);
    window.addEventListener("my-message", handleMyMessage);
    window.addEventListener("my-custom-message", handleMyCustomMessage);

    // Overkill for communication WITHIN the same window
    window.postMessage("Hello 1 (send from React useEffect - similar to index.js)");
    window.postMessage("Hello 2 (send from React useEffect - similar to index.js)");

    // Custom message
    window.dispatchEvent(new MessageEvent("my-message", { data: "Holla 1 (my-message send from React useEffect - similar to index.js)" }));

    // Custom event
    window.dispatchEvent(new CustomEvent("my-custom-message", { detail: "Holla 2 (my-custom-message send from React useEffect - similar to index.js)" }));

    console.log("React component mounted - messages sent from useEffect");

    // Cleanup
    return () => {
      window.removeEventListener("message", handleMessage);
      window.removeEventListener("my-message", handleMyMessage);
      window.removeEventListener("my-custom-message", handleMyCustomMessage);
    };
  }, []); // Empty dependency array = runs once on mount

  // Additional listener in component body (equivalent to index.html inline script)
  useEffect(() => {
    const handleMessageInline = (ev) => {
      console.log("New message (subscribed from React component body - similar to index.html)");
      console.log(ev);

      setMessages(prev => [...prev, {
        id: Date.now() + Math.random(),
        data: ev.data,
        origin: ev.origin,
        source: 'Component body listener (message)',
        timestamp: new Date().toLocaleTimeString()
      }]);
    };

    // Subscribe to custom "my-message" events (equivalent to index.html inline script)
    const handleMyMessageInline = (ev) => {
      console.log("New my-message (subscribed from React component body - similar to index.html)");
      console.log(ev);

      setMessages(prev => [...prev, {
        id: Date.now() + Math.random(),
        data: ev.data,
        origin: 'MessageEvent',
        source: 'Component body listener (my-message)',
        timestamp: new Date().toLocaleTimeString()
      }]);
    };

    // Subscribe to custom "my-custom-message" events (equivalent to index.html inline script)
    const handleMyCustomMessageInline = (ev) => {
      console.log("New my-custom-message (subscribed from React component body - similar to index.html)");
      console.log(ev);

      setMessages(prev => [...prev, {
        id: Date.now() + Math.random(),
        data: ev.detail, // CustomEvent uses 'detail' instead of 'data'
        origin: 'CustomEvent',
        source: 'Component body listener (my-custom-message)',
        timestamp: new Date().toLocaleTimeString()
      }]);
    };

    window.addEventListener("message", handleMessageInline);
    window.addEventListener("my-message", handleMyMessageInline);
    window.addEventListener("my-custom-message", handleMyCustomMessageInline);

    // Overkill for communication WITHIN the same window
    window.postMessage("Hello 1 (message send from React component body - similar to index.html)");
    window.postMessage("Hello 2 (message send from React component body - similar to index.html)");

    // Custom message
    window.dispatchEvent(new MessageEvent("my-message", { data: "Holla 1 (my-message send from React component body - similar to index.html)" }));

    // Custom event
    window.dispatchEvent(new CustomEvent("my-custom-message", { detail: "Holla 2 (my-custom-message send from React component body - similar to index.html)" }));

    console.log("Messages sent from component body");

    return () => {
      window.removeEventListener("message", handleMessageInline);
      window.removeEventListener("my-message", handleMyMessageInline);
      window.removeEventListener("my-custom-message", handleMyCustomMessageInline);
    };
  }, []);

  const sendManualMessage = () => {
    const message = `Manual message sent at ${new Date().toLocaleTimeString()}`;
    window.postMessage(message);
    console.log("Manual message sent:", message);
  };

  const clearMessages = () => {
    setMessages([]);
  };

  return (
    <div className="app">
      <header className="header">
        <h1>React PostMessage Example</h1>
        <p className="subtitle">React implementation of the simple postMessage demo</p>
      </header>

      <div className="content">
        <div className="explanation">
          <h2>How This Works</h2>
          <p>
            This React app replicates the behavior of <code>1_simple</code>:
          </p>
          <ul>
            <li><strong>First useEffect</strong> - Mimics <code>index.js</code> (loaded first)</li>
            <li><strong>Second useEffect</strong> - Mimics inline <code>&lt;script&gt;</code> in <code>index.html</code> (loaded second)</li>
            <li>Both send messages via <code>window.postMessage()</code> (overkill for same-window communication)</li>
            <li>Both listen for messages via <code>window.addEventListener("message")</code></li>
            <li>Both dispatch <strong>MessageEvent</strong> via <code>window.dispatchEvent(new MessageEvent("my-message", &#123;data: ...&#125;))</code></li>
            <li>Both dispatch <strong>CustomEvent</strong> via <code>window.dispatchEvent(new CustomEvent("my-custom-message", &#123;detail: ...&#125;))</code></li>
            <li>Both listen for all custom events via <code>window.addEventListener()</code></li>
          </ul>
        </div>

        <div className="controls">
          <h2>Controls</h2>
          <button onClick={sendManualMessage} className="btn btn-primary">
            Send Manual Message
          </button>
          <button onClick={clearMessages} className="btn btn-secondary">
            Clear Messages
          </button>
        </div>

        <div className="messages">
          <h2>Received Messages ({messages.length})</h2>
          <div className="message-list">
            {messages.length === 0 ? (
              <div className="empty-state">
                No messages yet. Open the browser console to see logs!
              </div>
            ) : (
              messages.map(msg => (
                <div key={msg.id} className="message-item">
                  <div className="message-header">
                    <span className="message-source">{msg.source}</span>
                    <span className="message-time">{msg.timestamp}</span>
                  </div>
                  <div className="message-data">
                    <strong>Data:</strong> {JSON.stringify(msg.data)}
                  </div>
                  <div className="message-origin">
                    <strong>Origin:</strong> {msg.origin}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="console-note">
          <h3>📝 Check Browser Console</h3>
          <p>
            Open the browser DevTools (F12) to see console.log() output,
            which shows the same messages as the original simple example.
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;
