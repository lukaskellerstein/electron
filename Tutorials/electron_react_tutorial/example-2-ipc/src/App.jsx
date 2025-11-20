import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [systemInfo, setSystemInfo] = useState(null);
  const [appInfo, setAppInfo] = useState(null);
  const [fileContent, setFileContent] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    // Load system info on mount
    loadSystemInfo();

    // Listen for app info
    window.electronAPI.onMessage('app-info-reply', (info) => {
      setAppInfo(info);
    });

    // Request app info
    window.electronAPI.sendMessage('get-app-info');

    return () => {
      // Cleanup listeners if needed
    };
  }, []);

  const loadSystemInfo = async () => {
    const info = await window.electronAPI.invoke('get-system-info');
    setSystemInfo(info);
  };

  const handleReadFile = async () => {
    // For demo, reading package.json
    const result = await window.electronAPI.invoke('read-file', './package.json');
    if (result.success) {
      setFileContent(result.content);
      setStatus('File read successfully');
    } else {
      setStatus(`Error: ${result.error}`);
    }
  };

  const handleWriteFile = async () => {
    const testPath = './test-output.txt';
    const testContent = `Test file created at ${new Date().toISOString()}`;

    const result = await window.electronAPI.invoke('write-file', {
      filePath: testPath,
      content: testContent,
    });

    if (result.success) {
      setStatus(`File written successfully to ${testPath}`);
    } else {
      setStatus(`Error: ${result.error}`);
    }
  };

  return (
    <div className="App">
      <h1>Electron IPC Example</h1>

      <div className="section">
        <h2>System Information</h2>
        {systemInfo && (
          <pre>{JSON.stringify(systemInfo, null, 2)}</pre>
        )}
      </div>

      <div className="section">
        <h2>App Information</h2>
        {appInfo && (
          <pre>{JSON.stringify(appInfo, null, 2)}</pre>
        )}
      </div>

      <div className="section">
        <h2>File Operations</h2>
        <div className="button-group">
          <button onClick={handleReadFile}>Read package.json</button>
          <button onClick={handleWriteFile}>Write Test File</button>
        </div>
        {status && <p className="status">{status}</p>}
        {fileContent && (
          <pre className="file-content">
            {fileContent.substring(0, 500)}...
          </pre>
        )}
      </div>
    </div>
  );
}

export default App;
