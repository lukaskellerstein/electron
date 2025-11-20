# Electron + React Tutorial - Progressive Learning Guide

This tutorial will guide you through learning Electron with React via practical examples, from basic setup to advanced AI agent integration.

## Project Structure Overview

```
electron-react-tutorial/
├── example-1-basic/           # Simple Electron + React
├── example-2-ipc/             # Inter-Process Communication
├── example-3-webworkers/      # Web Workers integration
├── example-4-ai-webworker/    # AI Agents in Web Workers
└── example-5-ai-api/          # AI Agents in separate API process
```

---

## Example 1: Simple Electron with React App

**Goal**: Set up a basic Electron application with a React frontend.

### Project Structure

```
example-1-basic/
├── package.json
├── electron/
│   └── main.js              # Electron main process
├── public/
│   └── index.html
└── src/
    ├── App.jsx              # React app
    └── index.jsx            # React entry point
```

### Implementation Steps

#### 1. Initialize Project

```bash
mkdir example-1-basic && cd example-1-basic
npm init -y
npm install electron react react-dom
npm install --save-dev @vitejs/plugin-react vite electron-builder concurrently wait-on cross-env
```

#### 2. Create package.json scripts

```json
{
  "name": "example-1-basic",
  "version": "1.0.0",
  "main": "electron/main.js",
  "scripts": {
    "dev": "concurrently \"npm run dev:vite\" \"npm run dev:electron\"",
    "dev:vite": "vite",
    "dev:electron": "wait-on http://localhost:5173 && cross-env NODE_ENV=development electron .",
    "build": "vite build",
    "build:electron": "electron-builder"
  }
}
```

#### 3. Create vite.config.js

```javascript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "./",
  build: {
    outDir: "dist",
  },
});
```

#### 4. Create electron/main.js (Main Process)

```javascript
const { app, BrowserWindow } = require("electron");
const path = require("path");

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, "preload.js"),
    },
  });

  // In development, load from Vite dev server
  if (process.env.NODE_ENV === "development") {
    mainWindow.loadURL("http://localhost:5173");
    mainWindow.webContents.openDevTools();
  } else {
    // In production, load the built files
    mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
```

#### 5. Create public/index.html

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Electron React App</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/index.jsx"></script>
  </body>
</html>
```

#### 6. Create src/index.jsx

```javascript
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

#### 7. Create src/App.jsx

```javascript
import React, { useState } from "react";
import "./App.css";

function App() {
  const [count, setCount] = useState(0);

  return (
    <div className="App">
      <h1>Electron + React App</h1>
      <p>This is Example 1: Basic Setup</p>
      <div className="card">
        <button onClick={() => setCount(count + 1)}>Count is {count}</button>
      </div>
    </div>
  );
}

export default App;
```

#### 8. Create basic CSS files

```css
/* src/index.css */
body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto",
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* src/App.css */
.App {
  text-align: center;
  padding: 2rem;
}

.card {
  padding: 2rem;
}

button {
  font-size: 1rem;
  padding: 0.6rem 1.2rem;
  cursor: pointer;
  background-color: #646cff;
  color: white;
  border: none;
  border-radius: 8px;
}

button:hover {
  background-color: #535bf2;
}
```

### Running Example 1

```bash
npm run dev
```

---

## Example 2: Communication Between Electron and React

**Goal**: Learn IPC (Inter-Process Communication) between main process and renderer process.

### Project Structure

```
example-2-ipc/
├── electron/
│   ├── main.js
│   └── preload.js           # Context bridge
└── src/
    └── App.jsx
```

### Key Concepts

- **Main Process**: Node.js environment, can access file system, OS APIs
- **Renderer Process**: Browser environment, runs React app
- **IPC**: Communication channel between processes
- **Context Bridge**: Secure way to expose APIs to renderer

### Implementation Steps

#### 1. Create electron/preload.js

```javascript
const { contextBridge, ipcRenderer } = require("electron");

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld("electronAPI", {
  // Send message to main process
  sendMessage: (channel, data) => {
    const validChannels = ["get-app-info", "save-file", "open-file"];
    if (validChannels.includes(channel)) {
      ipcRenderer.send(channel, data);
    }
  },

  // Receive message from main process
  onMessage: (channel, callback) => {
    const validChannels = ["app-info-reply", "file-saved", "file-opened"];
    if (validChannels.includes(channel)) {
      ipcRenderer.on(channel, (event, ...args) => callback(...args));
    }
  },

  // Invoke (request-response pattern)
  invoke: (channel, data) => {
    const validChannels = ["get-system-info", "read-file", "write-file"];
    if (validChannels.includes(channel)) {
      return ipcRenderer.invoke(channel, data);
    }
  },

  // Remove listener
  removeListener: (channel, callback) => {
    const validChannels = ["app-info-reply", "file-saved", "file-opened"];
    if (validChannels.includes(channel)) {
      ipcRenderer.removeListener(channel, callback);
    }
  },
});
```

#### 2. Update electron/main.js

```javascript
const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs").promises;

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, "preload.js"),
    },
  });

  if (process.env.NODE_ENV === "development") {
    mainWindow.loadURL("http://localhost:5173");
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }
}

// IPC Handlers

// Handle async request-response pattern
ipcMain.handle("get-system-info", async () => {
  return {
    platform: process.platform,
    arch: process.arch,
    version: process.version,
    appVersion: app.getVersion(),
    electronVersion: process.versions.electron,
  };
});

ipcMain.handle("read-file", async (event, filePath) => {
  try {
    const content = await fs.readFile(filePath, "utf-8");
    return { success: true, content };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle("write-file", async (event, { filePath, content }) => {
  try {
    await fs.writeFile(filePath, content, "utf-8");
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Handle one-way messages
ipcMain.on("get-app-info", (event) => {
  event.reply("app-info-reply", {
    name: app.getName(),
    version: app.getVersion(),
  });
});

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
```

#### 3. Create src/App.jsx

```javascript
import React, { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [systemInfo, setSystemInfo] = useState(null);
  const [appInfo, setAppInfo] = useState(null);
  const [fileContent, setFileContent] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    // Load system info on mount
    loadSystemInfo();

    // Listen for app info
    window.electronAPI.onMessage("app-info-reply", (info) => {
      setAppInfo(info);
    });

    // Request app info
    window.electronAPI.sendMessage("get-app-info");

    return () => {
      // Cleanup listeners if needed
    };
  }, []);

  const loadSystemInfo = async () => {
    const info = await window.electronAPI.invoke("get-system-info");
    setSystemInfo(info);
  };

  const handleReadFile = async () => {
    // For demo, reading package.json
    const result = await window.electronAPI.invoke(
      "read-file",
      "./package.json"
    );
    if (result.success) {
      setFileContent(result.content);
      setStatus("File read successfully");
    } else {
      setStatus(`Error: ${result.error}`);
    }
  };

  const handleWriteFile = async () => {
    const testPath = "./test-output.txt";
    const testContent = `Test file created at ${new Date().toISOString()}`;

    const result = await window.electronAPI.invoke("write-file", {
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
        {systemInfo && <pre>{JSON.stringify(systemInfo, null, 2)}</pre>}
      </div>

      <div className="section">
        <h2>App Information</h2>
        {appInfo && <pre>{JSON.stringify(appInfo, null, 2)}</pre>}
      </div>

      <div className="section">
        <h2>File Operations</h2>
        <div className="button-group">
          <button onClick={handleReadFile}>Read package.json</button>
          <button onClick={handleWriteFile}>Write Test File</button>
        </div>
        {status && <p className="status">{status}</p>}
        {fileContent && (
          <pre className="file-content">{fileContent.substring(0, 500)}...</pre>
        )}
      </div>
    </div>
  );
}

export default App;
```

#### 4. Update src/App.css

```css
.App {
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
}

.section {
  margin: 2rem 0;
  padding: 1rem;
  border: 1px solid #ccc;
  border-radius: 8px;
}

.button-group {
  display: flex;
  gap: 1rem;
  margin: 1rem 0;
}

button {
  font-size: 1rem;
  padding: 0.6rem 1.2rem;
  cursor: pointer;
  background-color: #646cff;
  color: white;
  border: none;
  border-radius: 8px;
}

button:hover {
  background-color: #535bf2;
}

pre {
  background-color: #f5f5f5;
  padding: 1rem;
  border-radius: 4px;
  overflow-x: auto;
  text-align: left;
}

.status {
  padding: 0.5rem;
  margin: 1rem 0;
  background-color: #e8f5e9;
  border-radius: 4px;
}

.file-content {
  max-height: 300px;
  overflow-y: auto;
}
```

### Running Example 2

```bash
npm run dev
```

---

## Example 3: Web Workers + Electron + React

**Goal**: Learn to offload heavy computations to Web Workers without blocking the UI.

### Project Structure

```
example-3-webworkers/
├── electron/
│   ├── main.js
│   └── preload.js
├── public/
│   └── workers/
│       └── compute.worker.js    # Web Worker
└── src/
    ├── hooks/
    │   └── useWorker.js         # Custom hook for workers
    └── App.jsx
```

### Key Concepts

- Web Workers run in separate threads
- Cannot access DOM or window object
- Communicate via postMessage
- Perfect for CPU-intensive tasks

### Implementation Steps

#### 1. Create public/workers/compute.worker.js

```javascript
// Web Worker for heavy computations
self.addEventListener("message", (event) => {
  const { type, data } = event.data;

  switch (type) {
    case "COMPUTE_FIBONACCI":
      const result = fibonacci(data.n);
      self.postMessage({
        type: "FIBONACCI_RESULT",
        result: result,
        n: data.n,
      });
      break;

    case "COMPUTE_PRIME_NUMBERS":
      const primes = calculatePrimes(data.max);
      self.postMessage({
        type: "PRIMES_RESULT",
        result: primes,
        count: primes.length,
      });
      break;

    case "PROCESS_LARGE_ARRAY":
      const processed = processArray(data.array);
      self.postMessage({
        type: "ARRAY_PROCESSED",
        result: processed,
      });
      break;

    case "SIMULATE_LONG_TASK":
      simulateLongTask(data.duration);
      self.postMessage({
        type: "TASK_COMPLETED",
        message: `Task completed after ${data.duration}ms`,
      });
      break;

    default:
      self.postMessage({
        type: "ERROR",
        error: "Unknown task type",
      });
  }
});

// Fibonacci calculation (recursive - intentionally slow)
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

// Calculate prime numbers up to max
function calculatePrimes(max) {
  const primes = [];
  for (let i = 2; i <= max; i++) {
    if (isPrime(i)) {
      primes.push(i);
    }
  }
  return primes;
}

function isPrime(num) {
  for (let i = 2; i <= Math.sqrt(num); i++) {
    if (num % i === 0) return false;
  }
  return num > 1;
}

// Process large array
function processArray(array) {
  return array.map((item) => {
    // Simulate heavy processing
    let result = item;
    for (let i = 0; i < 1000; i++) {
      result = Math.sqrt(result * result + 1);
    }
    return result;
  });
}

// Simulate long-running task
function simulateLongTask(duration) {
  const start = Date.now();
  while (Date.now() - start < duration) {
    // Busy wait
  }
}

// Keep worker alive
self.postMessage({ type: "READY" });
```

#### 2. Create src/hooks/useWorker.js

```javascript
import { useEffect, useRef, useState, useCallback } from "react";

export function useWorker(workerPath) {
  const workerRef = useRef(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState(null);
  const messageHandlersRef = useRef(new Map());

  useEffect(() => {
    // Create worker
    try {
      workerRef.current = new Worker(workerPath);

      workerRef.current.onmessage = (event) => {
        const { type } = event.data;

        if (type === "READY") {
          setIsReady(true);
          return;
        }

        // Call registered handler for this message type
        const handler = messageHandlersRef.current.get(type);
        if (handler) {
          handler(event.data);
        }
      };

      workerRef.current.onerror = (error) => {
        setError(error.message);
        console.error("Worker error:", error);
      };
    } catch (err) {
      setError(err.message);
      console.error("Failed to create worker:", err);
    }

    // Cleanup
    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
      }
    };
  }, [workerPath]);

  // Register message handler
  const onMessage = useCallback((type, handler) => {
    messageHandlersRef.current.set(type, handler);
  }, []);

  // Send message to worker
  const postMessage = useCallback(
    (message) => {
      if (workerRef.current && isReady) {
        workerRef.current.postMessage(message);
      } else {
        console.warn("Worker not ready");
      }
    },
    [isReady]
  );

  return {
    postMessage,
    onMessage,
    isReady,
    error,
  };
}
```

#### 3. Create src/App.jsx

```javascript
import React, { useState, useEffect } from "react";
import { useWorker } from "./hooks/useWorker";
import "./App.css";

function App() {
  const [fibNumber, setFibNumber] = useState(35);
  const [fibResult, setFibResult] = useState(null);
  const [primeMax, setPrimeMax] = useState(10000);
  const [primeCount, setPrimeCount] = useState(null);
  const [isComputing, setIsComputing] = useState(false);
  const [computeTime, setComputeTime] = useState(null);
  const [uiCounter, setUiCounter] = useState(0);

  // Initialize worker
  const worker = useWorker("/workers/compute.worker.js");

  // Register message handlers
  useEffect(() => {
    if (!worker.isReady) return;

    worker.onMessage("FIBONACCI_RESULT", (data) => {
      setFibResult(data.result);
      setIsComputing(false);
      setComputeTime(Date.now() - computeStartTime);
    });

    worker.onMessage("PRIMES_RESULT", (data) => {
      setPrimeCount(data.count);
      setIsComputing(false);
      setComputeTime(Date.now() - computeStartTime);
    });

    worker.onMessage("TASK_COMPLETED", (data) => {
      setIsComputing(false);
      alert(data.message);
    });
  }, [worker.isReady]);

  let computeStartTime = 0;

  const handleComputeFibonacci = () => {
    setIsComputing(true);
    setFibResult(null);
    setComputeTime(null);
    computeStartTime = Date.now();

    worker.postMessage({
      type: "COMPUTE_FIBONACCI",
      data: { n: fibNumber },
    });
  };

  const handleComputePrimes = () => {
    setIsComputing(true);
    setPrimeCount(null);
    setComputeTime(null);
    computeStartTime = Date.now();

    worker.postMessage({
      type: "COMPUTE_PRIME_NUMBERS",
      data: { max: primeMax },
    });
  };

  const handleLongTask = () => {
    setIsComputing(true);
    worker.postMessage({
      type: "SIMULATE_LONG_TASK",
      data: { duration: 3000 },
    });
  };

  // UI counter to show non-blocking behavior
  useEffect(() => {
    const interval = setInterval(() => {
      setUiCounter((c) => c + 1);
    }, 100);
    return () => clearInterval(interval);
  }, []);

  if (worker.error) {
    return <div className="error">Worker Error: {worker.error}</div>;
  }

  if (!worker.isReady) {
    return <div className="loading">Initializing worker...</div>;
  }

  return (
    <div className="App">
      <h1>Web Workers Example</h1>

      <div className="ui-status">
        <p>
          UI Counter (updates every 100ms): <strong>{uiCounter}</strong>
        </p>
        <p>
          This counter proves the UI stays responsive during heavy computations!
        </p>
      </div>

      <div className="section">
        <h2>Fibonacci Calculator</h2>
        <div className="controls">
          <label>
            Calculate Fibonacci of:
            <input
              type="number"
              value={fibNumber}
              onChange={(e) => setFibNumber(Number(e.target.value))}
              min="1"
              max="45"
              disabled={isComputing}
            />
          </label>
          <button onClick={handleComputeFibonacci} disabled={isComputing}>
            {isComputing ? "Computing..." : "Calculate"}
          </button>
        </div>
        {fibResult !== null && (
          <div className="result">
            <p>
              Result: <strong>{fibResult}</strong>
            </p>
            {computeTime && <p>Computed in: {computeTime}ms</p>}
          </div>
        )}
      </div>

      <div className="section">
        <h2>Prime Number Counter</h2>
        <div className="controls">
          <label>
            Find primes up to:
            <input
              type="number"
              value={primeMax}
              onChange={(e) => setPrimeMax(Number(e.target.value))}
              min="1"
              max="1000000"
              disabled={isComputing}
            />
          </label>
          <button onClick={handleComputePrimes} disabled={isComputing}>
            {isComputing ? "Computing..." : "Calculate"}
          </button>
        </div>
        {primeCount !== null && (
          <div className="result">
            <p>
              Found <strong>{primeCount}</strong> prime numbers
            </p>
            {computeTime && <p>Computed in: {computeTime}ms</p>}
          </div>
        )}
      </div>

      <div className="section">
        <h2>Long Running Task</h2>
        <button onClick={handleLongTask} disabled={isComputing}>
          {isComputing ? "Running..." : "Run 3 Second Task"}
        </button>
        <p className="note">
          Notice how the UI counter keeps updating even during this task!
        </p>
      </div>
    </div>
  );
}

export default App;
```

#### 4. Update src/App.css

```css
.App {
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
}

.ui-status {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1.5rem;
  border-radius: 12px;
  margin-bottom: 2rem;
  text-align: center;
}

.ui-status strong {
  font-size: 2rem;
  display: block;
  margin: 0.5rem 0;
}

.section {
  margin: 2rem 0;
  padding: 1.5rem;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  background: white;
}

.section h2 {
  margin-top: 0;
  color: #333;
}

.controls {
  display: flex;
  gap: 1rem;
  align-items: center;
  margin: 1rem 0;
  flex-wrap: wrap;
}

label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

input[type="number"] {
  padding: 0.5rem;
  border: 1px solid #ccc;
  border-radius: 4px;
  width: 120px;
  font-size: 1rem;
}

button {
  font-size: 1rem;
  padding: 0.6rem 1.5rem;
  cursor: pointer;
  background-color: #646cff;
  color: white;
  border: none;
  border-radius: 8px;
  transition: background-color 0.3s;
}

button:hover:not(:disabled) {
  background-color: #535bf2;
}

button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.result {
  margin-top: 1rem;
  padding: 1rem;
  background-color: #e8f5e9;
  border-radius: 8px;
  border-left: 4px solid #4caf50;
}

.result strong {
  color: #2e7d32;
  font-size: 1.2rem;
}

.note {
  color: #666;
  font-style: italic;
  margin-top: 1rem;
}

.loading,
.error {
  text-align: center;
  padding: 2rem;
  font-size: 1.2rem;
}

.error {
  color: #d32f2f;
}
```

### Running Example 3

```bash
npm run dev
```

---

## Example 4: AI Agents in Web Workers (Complete Solution 1)

**Goal**: Run Claude AI agents in Web Workers, triggered from React chat UI.

### Project Structure

```
example-4-ai-webworker/
├── electron/
│   ├── main.js
│   └── preload.js
├── public/
│   └── workers/
│       └── ai-agent.worker.js
└── src/
    ├── components/
    │   ├── ChatInterface.jsx
    │   └── MessageList.jsx
    ├── hooks/
    │   └── useAIAgent.js
    └── App.jsx
```

### Prerequisites

```bash
npm install @anthropic-ai/sdk
```

### Implementation Steps

#### 1. Create public/workers/ai-agent.worker.js

```javascript
// Import Anthropic SDK in worker
importScripts(
  "https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@0.27.3/dist/anthropic.min.js"
);

let anthropic;
let isInitialized = false;

// Initialize Anthropic client
self.addEventListener("message", async (event) => {
  const { type, data } = event.data;

  try {
    switch (type) {
      case "INIT":
        await initializeAgent(data.apiKey);
        break;

      case "SEND_MESSAGE":
        await sendMessage(data);
        break;

      case "STREAM_MESSAGE":
        await streamMessage(data);
        break;

      default:
        self.postMessage({
          type: "ERROR",
          error: "Unknown message type",
        });
    }
  } catch (error) {
    self.postMessage({
      type: "ERROR",
      error: error.message,
      details: error.stack,
    });
  }
});

async function initializeAgent(apiKey) {
  try {
    anthropic = new Anthropic({
      apiKey: apiKey,
    });

    isInitialized = true;

    self.postMessage({
      type: "INITIALIZED",
      message: "AI Agent initialized successfully",
    });
  } catch (error) {
    self.postMessage({
      type: "ERROR",
      error: "Failed to initialize AI agent: " + error.message,
    });
  }
}

async function sendMessage(data) {
  if (!isInitialized) {
    throw new Error("Agent not initialized");
  }

  const { messages, systemPrompt } = data;

  self.postMessage({
    type: "THINKING",
    message: "AI is thinking...",
  });

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4096,
    system: systemPrompt || "You are a helpful AI assistant.",
    messages: messages,
  });

  self.postMessage({
    type: "MESSAGE_COMPLETE",
    response: {
      content: response.content[0].text,
      usage: response.usage,
      model: response.model,
    },
  });
}

async function streamMessage(data) {
  if (!isInitialized) {
    throw new Error("Agent not initialized");
  }

  const { messages, systemPrompt } = data;

  self.postMessage({
    type: "STREAM_START",
    message: "Starting stream...",
  });

  const stream = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4096,
    system: systemPrompt || "You are a helpful AI assistant.",
    messages: messages,
    stream: true,
  });

  let fullText = "";

  for await (const event of stream) {
    if (
      event.type === "content_block_delta" &&
      event.delta.type === "text_delta"
    ) {
      fullText += event.delta.text;

      self.postMessage({
        type: "STREAM_CHUNK",
        chunk: event.delta.text,
        fullText: fullText,
      });
    }

    if (event.type === "message_stop") {
      self.postMessage({
        type: "STREAM_END",
        fullText: fullText,
      });
    }
  }
}

self.postMessage({ type: "READY" });
```

#### 2. Create src/hooks/useAIAgent.js

```javascript
import { useEffect, useRef, useState, useCallback } from "react";

export function useAIAgent() {
  const workerRef = useRef(null);
  const [isReady, setIsReady] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [error, setError] = useState(null);
  const [streamingText, setStreamingText] = useState("");
  const messageHandlersRef = useRef(new Map());

  useEffect(() => {
    // Create worker
    try {
      workerRef.current = new Worker("/workers/ai-agent.worker.js");

      workerRef.current.onmessage = (event) => {
        const { type, error: errorMsg } = event.data;

        if (type === "READY") {
          setIsReady(true);
          return;
        }

        if (type === "ERROR") {
          setError(errorMsg);
          setIsThinking(false);
          return;
        }

        if (type === "INITIALIZED") {
          setIsInitialized(true);
          return;
        }

        if (type === "THINKING") {
          setIsThinking(true);
          return;
        }

        if (type === "STREAM_START") {
          setIsThinking(false);
          setStreamingText("");
          return;
        }

        if (type === "STREAM_CHUNK") {
          setStreamingText(event.data.fullText);
        }

        if (type === "STREAM_END") {
          setIsThinking(false);
        }

        // Call registered handler
        const handler = messageHandlersRef.current.get(type);
        if (handler) {
          handler(event.data);
        }
      };

      workerRef.current.onerror = (error) => {
        setError(error.message);
        console.error("Worker error:", error);
      };
    } catch (err) {
      setError(err.message);
    }

    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
      }
    };
  }, []);

  const initialize = useCallback(
    (apiKey) => {
      if (workerRef.current && isReady) {
        workerRef.current.postMessage({
          type: "INIT",
          data: { apiKey },
        });
      }
    },
    [isReady]
  );

  const sendMessage = useCallback(
    (messages, systemPrompt) => {
      if (workerRef.current && isInitialized) {
        setError(null);
        workerRef.current.postMessage({
          type: "SEND_MESSAGE",
          data: { messages, systemPrompt },
        });
      }
    },
    [isInitialized]
  );

  const streamMessage = useCallback(
    (messages, systemPrompt) => {
      if (workerRef.current && isInitialized) {
        setError(null);
        setStreamingText("");
        workerRef.current.postMessage({
          type: "STREAM_MESSAGE",
          data: { messages, systemPrompt },
        });
      }
    },
    [isInitialized]
  );

  const onMessage = useCallback((type, handler) => {
    messageHandlersRef.current.set(type, handler);
  }, []);

  return {
    initialize,
    sendMessage,
    streamMessage,
    onMessage,
    isReady,
    isInitialized,
    isThinking,
    streamingText,
    error,
  };
}
```

#### 3. Create src/components/MessageList.jsx

```javascript
import React from "react";
import "./MessageList.css";

export function MessageList({ messages, streamingText }) {
  return (
    <div className="message-list">
      {messages.map((msg, index) => (
        <div key={index} className={`message ${msg.role}`}>
          <div className="message-role">
            {msg.role === "user" ? "You" : "Claude"}
          </div>
          <div className="message-content">{msg.content}</div>
        </div>
      ))}

      {streamingText && (
        <div className="message assistant streaming">
          <div className="message-role">Claude</div>
          <div className="message-content">
            {streamingText}
            <span className="cursor">▊</span>
          </div>
        </div>
      )}
    </div>
  );
}
```

#### 4. Create src/components/MessageList.css

```css
.message-list {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.message {
  padding: 1rem;
  border-radius: 12px;
  max-width: 80%;
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.message.user {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  align-self: flex-end;
  margin-left: auto;
}

.message.assistant {
  background: #f5f5f5;
  color: #333;
  align-self: flex-start;
  border: 1px solid #e0e0e0;
}

.message.streaming {
  background: #e3f2fd;
  border: 1px solid #90caf9;
}

.message-role {
  font-weight: bold;
  font-size: 0.875rem;
  margin-bottom: 0.5rem;
  opacity: 0.8;
}

.message-content {
  line-height: 1.6;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.cursor {
  display: inline-block;
  animation: blink 1s infinite;
  margin-left: 2px;
}

@keyframes blink {
  0%,
  50% {
    opacity: 1;
  }
  51%,
  100% {
    opacity: 0;
  }
}
```

#### 5. Create src/components/ChatInterface.jsx

```javascript
import React, { useState, useRef, useEffect } from "react";
import { MessageList } from "./MessageList";
import "./ChatInterface.css";

export function ChatInterface({ agent }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [systemPrompt, setSystemPrompt] = useState(
    "You are a helpful AI assistant."
  );
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Register message handler
    agent.onMessage("MESSAGE_COMPLETE", (data) => {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.response.content,
        },
      ]);
    });

    agent.onMessage("STREAM_END", (data) => {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.fullText,
        },
      ]);
    });
  }, [agent]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, agent.streamingText]);

  const handleSend = () => {
    if (!input.trim() || agent.isThinking) return;

    const userMessage = { role: "user", content: input };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");

    // Convert to Anthropic format
    const apiMessages = newMessages.map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));

    // Use streaming
    agent.streamMessage(apiMessages, systemPrompt);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  return (
    <div className="chat-interface">
      <div className="chat-header">
        <h2>Claude AI Chat</h2>
        <button onClick={clearChat} className="clear-button">
          Clear Chat
        </button>
      </div>

      <div className="system-prompt">
        <label>
          System Prompt:
          <input
            type="text"
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            disabled={agent.isThinking}
          />
        </label>
      </div>

      <MessageList messages={messages} streamingText={agent.streamingText} />

      <div ref={messagesEndRef} />

      <div className="chat-input">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type your message... (Enter to send, Shift+Enter for new line)"
          disabled={agent.isThinking}
          rows="3"
        />
        <button
          onClick={handleSend}
          disabled={agent.isThinking || !input.trim()}
        >
          {agent.isThinking ? "Thinking..." : "Send"}
        </button>
      </div>

      {agent.error && <div className="error-message">Error: {agent.error}</div>}
    </div>
  );
}
```

#### 6. Create src/components/ChatInterface.css

```css
.chat-interface {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: white;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.chat-header h2 {
  margin: 0;
}

.clear-button {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.3s;
}

.clear-button:hover {
  background: rgba(255, 255, 255, 0.3);
}

.system-prompt {
  padding: 1rem 1.5rem;
  background: #f9f9f9;
  border-bottom: 1px solid #e0e0e0;
}

.system-prompt label {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: #666;
}

.system-prompt input {
  padding: 0.5rem;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 0.875rem;
}

.chat-input {
  display: flex;
  gap: 1rem;
  padding: 1rem 1.5rem;
  border-top: 1px solid #e0e0e0;
  background: white;
}

.chat-input textarea {
  flex: 1;
  padding: 0.75rem;
  border: 1px solid #ccc;
  border-radius: 8px;
  font-size: 1rem;
  font-family: inherit;
  resize: none;
}

.chat-input textarea:focus {
  outline: none;
  border-color: #667eea;
}

.chat-input button {
  padding: 0.75rem 2rem;
  background: #646cff;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.3s;
  white-space: nowrap;
}

.chat-input button:hover:not(:disabled) {
  background: #535bf2;
}

.chat-input button:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.error-message {
  padding: 1rem;
  background: #ffebee;
  color: #c62828;
  border-top: 1px solid #ef5350;
  text-align: center;
}
```

#### 7. Create src/App.jsx

```javascript
import React, { useState } from "react";
import { useAIAgent } from "./hooks/useAIAgent";
import { ChatInterface } from "./components/ChatInterface";
import "./App.css";

function App() {
  const [apiKey, setApiKey] = useState("");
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
            onKeyPress={(e) => e.key === "Enter" && handleInitialize()}
          />

          <button onClick={handleInitialize} disabled={!apiKey.trim()}>
            Initialize Agent
          </button>

          <div className="info">
            <p>
              🔒 Your API key is stored locally and never sent to any server
              except Anthropic.
            </p>
            <p>
              📝 Get your API key from:{" "}
              <a
                href="https://console.anthropic.com/"
                target="_blank"
                rel="noopener noreferrer"
              >
                console.anthropic.com
              </a>
            </p>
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
```

#### 8. Create src/App.css

```css
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto",
    sans-serif;
}

.App {
  height: 100vh;
  overflow: hidden;
}

.loading-screen,
.api-key-screen {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.loading-content,
.api-key-form {
  text-align: center;
  color: white;
  padding: 2rem;
}

.api-key-form {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  padding: 3rem;
  max-width: 500px;
  width: 90%;
}

.api-key-form h1 {
  margin-top: 0;
  font-size: 2.5rem;
}

.api-key-form input {
  width: 100%;
  padding: 1rem;
  margin: 1rem 0;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
}

.api-key-form button {
  width: 100%;
  padding: 1rem;
  background: white;
  color: #667eea;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: bold;
  cursor: pointer;
  transition: transform 0.2s;
}

.api-key-form button:hover:not(:disabled) {
  transform: scale(1.05);
}

.api-key-form button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.info {
  margin-top: 2rem;
  font-size: 0.875rem;
  opacity: 0.9;
}

.info a {
  color: white;
  text-decoration: underline;
}

.spinner {
  margin: 2rem auto;
  width: 50px;
  height: 50px;
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
```

### Running Example 4

```bash
npm run dev
```

**Note**: You'll need an Anthropic API key from https://console.anthropic.com/

---

## Example 5: AI Agents in Separate API Process (Complete Solution 2)

**Goal**: Run AI agents in a separate Node.js process (API), communicate via IPC.

### Project Structure

```
example-5-ai-api/
├── electron/
│   ├── main.js
│   ├── preload.js
│   └── ai-server.js         # Separate process for AI
├── src/
│   ├── components/
│   │   ├── ChatInterface.jsx
│   │   └── MessageList.jsx
│   ├── hooks/
│   │   └── useAIService.js
│   └── App.jsx
└── package.json
```

### Prerequisites

```bash
npm install @anthropic-ai/sdk express cors
```

### Implementation Steps

#### 1. Create electron/ai-server.js

```javascript
const express = require("express");
const cors = require("cors");
const Anthropic = require("@anthropic-ai/sdk").default;

class AIServer {
  constructor(port = 3001) {
    this.port = port;
    this.app = express();
    this.anthropic = null;
    this.setupMiddleware();
    this.setupRoutes();
  }

  setupMiddleware() {
    this.app.use(cors());
    this.app.use(express.json());
  }

  setupRoutes() {
    // Health check
    this.app.get("/health", (req, res) => {
      res.json({
        status: "ok",
        initialized: !!this.anthropic,
      });
    });

    // Initialize with API key
    this.app.post("/api/initialize", (req, res) => {
      try {
        const { apiKey } = req.body;

        if (!apiKey) {
          return res.status(400).json({ error: "API key required" });
        }

        this.anthropic = new Anthropic({ apiKey });

        res.json({
          success: true,
          message: "AI service initialized",
        });
      } catch (error) {
        res.status(500).json({
          error: error.message,
        });
      }
    });

    // Send message (non-streaming)
    this.app.post("/api/message", async (req, res) => {
      try {
        if (!this.anthropic) {
          return res.status(400).json({ error: "Service not initialized" });
        }

        const { messages, systemPrompt } = req.body;

        const response = await this.anthropic.messages.create({
          model: "claude-sonnet-4-20250514",
          max_tokens: 4096,
          system: systemPrompt || "You are a helpful AI assistant.",
          messages: messages,
        });

        res.json({
          success: true,
          response: {
            content: response.content[0].text,
            usage: response.usage,
            model: response.model,
          },
        });
      } catch (error) {
        res.status(500).json({
          error: error.message,
          details: error.stack,
        });
      }
    });

    // Stream message (SSE)
    this.app.post("/api/stream", async (req, res) => {
      try {
        if (!this.anthropic) {
          return res.status(400).json({ error: "Service not initialized" });
        }

        const { messages, systemPrompt } = req.body;

        // Set headers for SSE
        res.setHeader("Content-Type", "text/event-stream");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");

        const stream = await this.anthropic.messages.create({
          model: "claude-sonnet-4-20250514",
          max_tokens: 4096,
          system: systemPrompt || "You are a helpful AI assistant.",
          messages: messages,
          stream: true,
        });

        for await (const event of stream) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            res.write(
              `data: ${JSON.stringify({
                type: "chunk",
                text: event.delta.text,
              })}\n\n`
            );
          }

          if (event.type === "message_stop") {
            res.write(
              `data: ${JSON.stringify({
                type: "done",
              })}\n\n`
            );
            res.end();
          }
        }
      } catch (error) {
        res.write(
          `data: ${JSON.stringify({
            type: "error",
            error: error.message,
          })}\n\n`
        );
        res.end();
      }
    });
  }

  start() {
    return new Promise((resolve) => {
      this.server = this.app.listen(this.port, () => {
        console.log(`AI Server running on port ${this.port}`);
        resolve(this.port);
      });
    });
  }

  stop() {
    return new Promise((resolve) => {
      if (this.server) {
        this.server.close(() => {
          console.log("AI Server stopped");
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
}

// If run directly
if (require.main === module) {
  const server = new AIServer();
  server.start();

  process.on("SIGINT", async () => {
    await server.stop();
    process.exit(0);
  });
}

module.exports = AIServer;
```

#### 2. Update electron/main.js

```javascript
const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const { fork } = require("child_process");
const AIServer = require("./ai-server");

let mainWindow;
let aiServer;
let serverProcess;

async function createWindow() {
  // Start AI server in same process (alternative: use fork for separate process)
  aiServer = new AIServer(3001);
  await aiServer.start();

  // Alternative: Start AI server in separate process
  // serverProcess = fork(path.join(__dirname, 'ai-server.js'));

  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, "preload.js"),
    },
  });

  if (process.env.NODE_ENV === "development") {
    mainWindow.loadURL("http://localhost:5173");
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

// IPC handlers for AI service
ipcMain.handle("ai-service-health", async () => {
  try {
    const response = await fetch("http://localhost:3001/health");
    return await response.json();
  } catch (error) {
    return { status: "error", error: error.message };
  }
});

ipcMain.handle("ai-service-initialize", async (event, apiKey) => {
  try {
    const response = await fetch("http://localhost:3001/api/initialize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ apiKey }),
    });
    return await response.json();
  } catch (error) {
    return { success: false, error: error.message };
  }
});

app.whenReady().then(createWindow);

app.on("window-all-closed", async () => {
  if (aiServer) {
    await aiServer.stop();
  }
  if (serverProcess) {
    serverProcess.kill();
  }
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
```

#### 3. Update electron/preload.js

```javascript
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  // AI Service APIs
  checkAIServiceHealth: () => ipcRenderer.invoke("ai-service-health"),
  initializeAIService: (apiKey) =>
    ipcRenderer.invoke("ai-service-initialize", apiKey),
});

// Expose fetch for API calls (already available in renderer, but explicit)
contextBridge.exposeInMainWorld("apiEndpoint", {
  baseUrl: "http://localhost:3001",
});
```

#### 4. Create src/hooks/useAIService.js

```javascript
import { useState, useCallback, useEffect } from "react";

const API_BASE = "http://localhost:3001";

export function useAIService() {
  const [isHealthy, setIsHealthy] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [error, setError] = useState(null);
  const [streamingText, setStreamingText] = useState("");

  // Check health on mount
  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 5000);
    return () => clearInterval(interval);
  }, []);

  const checkHealth = async () => {
    try {
      const response = await fetch(`${API_BASE}/health`);
      const data = await response.json();
      setIsHealthy(data.status === "ok");
      setIsInitialized(data.initialized);
    } catch (err) {
      setIsHealthy(false);
      setError("AI service not available");
    }
  };

  const initialize = useCallback(async (apiKey) => {
    try {
      setError(null);
      const response = await fetch(`${API_BASE}/api/initialize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey }),
      });

      const data = await response.json();

      if (data.success) {
        setIsInitialized(true);
      } else {
        setError(data.error || "Initialization failed");
      }
    } catch (err) {
      setError(err.message);
    }
  }, []);

  const sendMessage = useCallback(async (messages, systemPrompt) => {
    try {
      setError(null);
      setIsThinking(true);

      const response = await fetch(`${API_BASE}/api/message`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages, systemPrompt }),
      });

      const data = await response.json();
      setIsThinking(false);

      if (data.success) {
        return data.response;
      } else {
        setError(data.error);
        return null;
      }
    } catch (err) {
      setError(err.message);
      setIsThinking(false);
      return null;
    }
  }, []);

  const streamMessage = useCallback(async (messages, systemPrompt, onChunk) => {
    try {
      setError(null);
      setIsThinking(true);
      setStreamingText("");

      const response = await fetch(`${API_BASE}/api/stream`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages, systemPrompt }),
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      setIsThinking(false);

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = JSON.parse(line.slice(6));

            if (data.type === "chunk") {
              fullText += data.text;
              setStreamingText(fullText);
              if (onChunk) onChunk(data.text, fullText);
            } else if (data.type === "done") {
              return fullText;
            } else if (data.type === "error") {
              setError(data.error);
              return null;
            }
          }
        }
      }

      return fullText;
    } catch (err) {
      setError(err.message);
      setIsThinking(false);
      return null;
    }
  }, []);

  return {
    initialize,
    sendMessage,
    streamMessage,
    isHealthy,
    isInitialized,
    isThinking,
    streamingText,
    error,
  };
}
```

#### 5. Reuse ChatInterface and MessageList components from Example 4

#### 6. Create src/App.jsx

```javascript
import React, { useState, useEffect } from "react";
import { useAIService } from "./hooks/useAIService";
import { ChatInterface } from "./components/ChatInterface";
import "./App.css";

function App() {
  const [apiKey, setApiKey] = useState("");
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
          {service.error && <p className="error-text">{service.error}</p>}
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
            onKeyPress={(e) => e.key === "Enter" && handleInitialize()}
          />

          <button onClick={handleInitialize} disabled={!apiKey.trim()}>
            Initialize Service
          </button>

          <div className="info">
            <p>🔒 API communication via local HTTP server (port 3001)</p>
            <p>
              📝 Get your API key from:{" "}
              <a
                href="https://console.anthropic.com/"
                target="_blank"
                rel="noopener noreferrer"
              >
                console.anthropic.com
              </a>
            </p>
          </div>

          {service.error && <div className="error-banner">{service.error}</div>}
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
```

#### 7. Update src/components/ChatInterface.jsx to work with service

```javascript
// Update the handleSend function in ChatInterface.jsx

const handleSend = async () => {
  if (!input.trim() || agent.isThinking) return;

  const userMessage = { role: "user", content: input };
  const newMessages = [...messages, userMessage];
  setMessages(newMessages);
  setInput("");

  // Convert to Anthropic format
  const apiMessages = newMessages.map((msg) => ({
    role: msg.role,
    content: msg.content,
  }));

  // Use streaming with callback
  const result = await agent.streamMessage(
    apiMessages,
    systemPrompt,
    (chunk, fullText) => {
      // Optional: handle individual chunks if needed
    }
  );

  if (result) {
    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        content: result,
      },
    ]);
  }
};
```

### Running Example 5

```bash
npm run dev
```

---

## Comparison: Web Workers vs Separate API Process

### Web Workers (Example 4)

**Pros:**

- Runs in browser context
- Simpler setup
- Good for client-side processing
- Lower latency

**Cons:**

- Limited to browser capabilities
- Shares memory with renderer
- Can't access Node.js APIs directly

### Separate API Process (Example 5)

**Pros:**

- Full Node.js capabilities
- Better resource isolation
- Can be scaled independently
- Better for production
- Easier to add authentication/middleware

**Cons:**

- More complex setup
- Network overhead (even locally)
- Requires managing separate process

---

## Key Learnings

### 1. Electron Architecture

- **Main Process**: Node.js environment, one per app
- **Renderer Process**: Chromium browser, one per window
- **Preload Script**: Bridge between main and renderer

### 2. IPC Patterns

- `ipcRenderer.send()` / `ipcMain.on()`: One-way messages
- `ipcRenderer.invoke()` / `ipcMain.handle()`: Request-response
- Context Bridge: Secure API exposure

### 3. Web Workers

- Separate thread for CPU-intensive tasks
- No DOM access
- Message-based communication
- Perfect for computations

### 4. AI Integration

- Web Workers: Good for client-side AI processing
- Separate Process: Better for production, scalability
- Streaming: Better UX for long responses
- Error handling: Critical for robust apps

---

## Next Steps

1. **Add File System Operations**: Let users save/load chats
2. **Add Database**: Use SQLite for chat history
3. **Add Tools**: Implement function calling
4. **Add Multi-Modal**: Support images in chat
5. **Production Build**: Package as desktop app
6. **Add Tests**: Unit and integration tests
7. **Add Logging**: Better debugging and monitoring

---

## Common Issues & Solutions

### Issue: Worker not loading

**Solution**: Check Vite config for worker support

```javascript
// vite.config.js
export default defineConfig({
  worker: {
    format: "es",
  },
});
```

### Issue: CORS errors with API

**Solution**: Ensure CORS is enabled in Express

```javascript
app.use(cors());
```

### Issue: API key exposure

**Solution**: Never commit API keys, use environment variables

```javascript
// .env
ANTHROPIC_API_KEY = your - key - here;
```

### Issue: Streaming not working

**Solution**: Check SSE headers and ensure connection stays open

```javascript
res.setHeader("Content-Type", "text/event-stream");
res.setHeader("Cache-Control", "no-cache");
res.setHeader("Connection", "keep-alive");
```

---

## Resources

- [Electron Documentation](https://www.electronjs.org/docs/latest)
- [React Documentation](https://react.dev/)
- [Anthropic API Docs](https://docs.anthropic.com/)
- [Web Workers MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API)
- [Vite Documentation](https://vitejs.dev/)

---

## Conclusion

This tutorial covered:

1. ✅ Basic Electron + React setup
2. ✅ IPC communication patterns
3. ✅ Web Workers integration
4. ✅ AI Agents in Web Workers
5. ✅ AI Agents in separate API process

You now have a solid foundation for building desktop AI applications with Electron and React!
