import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [count, setCount] = useState(0);
  const [isElectron, setIsElectron] = useState(false);

  useEffect(() => {
    // Check if running in Electron
    const userAgent = navigator.userAgent.toLowerCase();
    if (userAgent.indexOf('electron') > -1) {
      setIsElectron(true);
    }

    // Log to console for headless verification
    console.log('React app mounted');
    console.log('Running in Electron:', userAgent.indexOf('electron') > -1);
  }, []);

  return (
    <div className="App">
      <header className="App-header">
        <h1>Electron + React Headless Sample</h1>
        <div className="card">
          <p>Environment: {isElectron ? 'Electron' : 'Browser'}</p>
          <button onClick={() => setCount((count) => count + 1)}>
            Count is {count}
          </button>
          <p>
            This app can run in both normal and headless mode.
          </p>
          <ul style={{ textAlign: 'left', marginTop: '20px' }}>
            <li>Normal mode: <code>npm start</code></li>
            <li>Headless mode: <code>npm run start:headless</code></li>
          </ul>
        </div>
      </header>
    </div>
  );
}

export default App;
