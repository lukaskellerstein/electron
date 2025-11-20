# Electron Communication Patterns Tutorial

This tutorial demonstrates various communication patterns specific to Electron applications. Electron apps have unique architecture with separate Main Process and Renderer Processes, enabling desktop application capabilities.

## Table of Contents

1. [Electron Architecture Overview](#electron-architecture-overview)
2. [Same Window Communication](#1-same-window-communication)
3. [Different Windows Communication](#2-different-windows-communication)
4. [Multiple Renderers (Main ↔ Renderer)](#3-multiple-renderers-main--renderer)

---

## Electron Architecture Overview

### Key Concepts

**Main Process**:
- One per application
- Runs Node.js environment
- Has access to all Node.js APIs and Electron APIs
- Manages application lifecycle
- Creates and manages BrowserWindows (Renderer Processes)
- No direct DOM access

**Renderer Process**:
- One per BrowserWindow/webview
- Runs Chromium browser environment
- Has access to Web APIs
- Can have Node.js integration (if enabled)
- Sandboxed for security (recommended)
- Each renderer is isolated from others

**IPC (Inter-Process Communication)**:
- `ipcMain` - Main process communication module
- `ipcRenderer` - Renderer process communication module
- `invoke`/`handle` - Request-response pattern (recommended)
- `send`/`on` - Fire-and-forget pattern
- Security: Use `contextBridge` for safe exposure to renderer

### Security Model

Modern Electron apps should:
- Enable `contextIsolation: true`
- Disable `nodeIntegration: false`
- Use `preload` scripts with `contextBridge`
- Validate all IPC messages
- Never pass untrusted content to IPC

---

## 1. Same Window Communication

Communication within a single Renderer Process (one BrowserWindow).

### 1.1 Basic Event Communication (Web APIs)

**Status**: ✅ Reference Web Tutorial

**Description**: Same as web examples - `postMessage`, `CustomEvent`, `MessageEvent` all work within a single renderer.

**Key Points**:
- Renderer process is essentially a web page
- All web communication patterns apply
- See `MY/web/1_simple` and `MY/web/2_react` for examples
- Additional benefit: Can use Node.js APIs if integration enabled

**Example**:
```javascript
// Works exactly like in web
window.postMessage('Hello', '*');
window.dispatchEvent(new CustomEvent('my-event', { detail: 'data' }));

// Plus Electron-specific: Access to require() if Node integration enabled
const { ipcRenderer } = require('electron');
```

---

### 1.2 Renderer Internal Communication with Node.js

**Status**: ⏳ TODO

**Description**: Using Node.js EventEmitter within a renderer for component communication.

**Key Concepts**:
- Node.js `EventEmitter` for pub/sub pattern
- More powerful than web CustomEvent
- Can pass complex objects, functions (not serialized)
- Only works within same renderer

**Implementation**:

```javascript
// event-bus.js
const { EventEmitter } = require('events');
const eventBus = new EventEmitter();
module.exports = eventBus;

// component-a.js
const eventBus = require('./event-bus');

// Emit event
eventBus.emit('data-updated', { id: 1, name: 'Test' });

// component-b.js
const eventBus = require('./event-bus');

// Listen for event
eventBus.on('data-updated', (data) => {
  console.log('Data updated:', data);
});
```

**Example to Build**:
- Electron app with multiple React components
- EventEmitter-based event bus
- Component communication without props
- Comparison with CustomEvent approach

---

## 2. Different Windows Communication

Communication between multiple Renderer Processes (multiple BrowserWindows) within the same Electron application.

### 2.1 Renderer ↔ Renderer (via Main Process)

**Status**: ⏳ TODO

**Description**: Renderers cannot communicate directly. They must go through Main Process. This is the standard pattern for multi-window Electron apps.

**Architecture**:
```
Renderer 1 → ipcRenderer.send → Main Process → webContents.send → Renderer 2
```

**Key Concepts**:
- Renderers are isolated from each other
- Main process acts as message broker/relay
- Main process manages window references
- Can broadcast to all windows or target specific window
- Secure by design (Main validates messages)

**Implementation Requirements**:

**Renderer 1 (Sender)**:
```javascript
// preload.js
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  sendToOtherWindow: (windowId, message) => {
    ipcRenderer.send('send-to-window', { windowId, message });
  },
  onMessageFromOtherWindow: (callback) => {
    ipcRenderer.on('message-from-window', (event, data) => callback(data));
  }
});

// renderer.js
window.electronAPI.sendToOtherWindow('window-2', {
  type: 'UPDATE',
  payload: 'Hello from Window 1'
});
```

**Main Process (Broker)**:
```javascript
const { app, BrowserWindow, ipcMain } = require('electron');

let windows = new Map(); // Track all windows

function createWindow(id) {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  windows.set(id, win);
  win.loadFile('index.html');

  win.on('closed', () => {
    windows.delete(id);
  });

  return win;
}

// Relay messages between windows
ipcMain.on('send-to-window', (event, { windowId, message }) => {
  const targetWindow = windows.get(windowId);
  if (targetWindow) {
    targetWindow.webContents.send('message-from-window', message);
  }
});

// Broadcast to all windows
ipcMain.on('broadcast', (event, message) => {
  windows.forEach((win, id) => {
    if (win.webContents !== event.sender) { // Don't send to sender
      win.webContents.send('broadcast-message', message);
    }
  });
});
```

**Renderer 2 (Receiver)**:
```javascript
// Listen for messages
window.electronAPI.onMessageFromOtherWindow((data) => {
  console.log('Received from other window:', data);
});
```

**Example to Build**:
- Multi-window Electron app
- Main window + settings window + detail window
- Message routing system in Main process
- Broadcast messages to all windows
- Target specific window by ID
- Window manager UI showing all open windows
- Features:
  - Open/close windows dynamically
  - Send message to specific window
  - Broadcast to all windows
  - Window state synchronization
  - Window discovery (list all open windows)

**Use Cases**:
- Multi-window dashboard applications
- Settings window ↔ main window sync
- Collaborative tools with multiple views
- Split-screen applications
- Master-detail window patterns

---

### 2.2 Renderer ↔ Renderer (Direct via MessagePort)

**Status**: ⏳ TODO (Advanced)

**Description**: Direct communication between renderers using `MessagePort` without going through Main process for every message. More efficient for high-frequency communication.

**Key Concepts**:
- Main process establishes MessagePort connection
- After setup, renderers communicate directly
- More complex but better performance
- Good for real-time collaboration features

**Implementation**:

**Main Process (Setup)**:
```javascript
const { MessageChannelMain } = require('electron');

ipcMain.on('request-direct-channel', (event, targetWindowId) => {
  const targetWindow = windows.get(targetWindowId);

  if (targetWindow) {
    // Create message channel
    const { port1, port2 } = new MessageChannelMain();

    // Send port1 to requesting window
    event.sender.postMessage('direct-channel-ready', null, [port1]);

    // Send port2 to target window
    targetWindow.webContents.postMessage('direct-channel-ready', null, [port2]);
  }
});
```

**Renderer (Usage)**:
```javascript
// preload.js
contextBridge.exposeInMainWorld('electronAPI', {
  requestDirectChannel: (targetWindowId) => {
    ipcRenderer.send('request-direct-channel', targetWindowId);
  }
});

// renderer.js
ipcRenderer.on('direct-channel-ready', (event) => {
  const [port] = event.ports;

  // Now communicate directly
  port.postMessage({ type: 'HELLO', data: 'Direct message!' });

  port.onmessage = (event) => {
    console.log('Direct message received:', event.data);
  };
});
```

**Example to Build**:
- Real-time collaboration between windows
- Performance comparison: MessagePort vs Main relay
- Use case: Chat between windows
- High-frequency data streaming

---

## 3. Multiple Renderers (Main ↔ Renderer)

Communication between Main Process and Renderer Processes. This is the core of Electron IPC.

### 3.1 Main Process ↔ Renderer Process (Basic IPC)

**Status**: ⏳ TODO

**Description**: Basic patterns for Main-Renderer communication using Electron IPC.

**Key Concepts**:
- Two patterns: invoke/handle (request-response) and send/on (fire-and-forget)
- invoke/handle is promise-based (recommended)
- send/on is event-based (legacy but still useful)
- Main → Renderer uses `webContents.send()`
- Renderer → Main uses `ipcRenderer.send()` or `ipcRenderer.invoke()`

**Pattern 1: invoke/handle (Request-Response)**

**Renderer**:
```javascript
// preload.js
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  openFile: () => ipcRenderer.invoke('dialog:openFile'),
  saveData: (data) => ipcRenderer.invoke('save-data', data)
});

// renderer.js
async function showAppVersion() {
  const version = await window.electronAPI.getAppVersion();
  console.log('App version:', version);
}

async function openFile() {
  const filePath = await window.electronAPI.openFile();
  console.log('Selected file:', filePath);
}
```

**Main Process**:
```javascript
const { app, ipcMain, dialog } = require('electron');

// Handle request from renderer
ipcMain.handle('get-app-version', () => {
  return app.getVersion();
});

ipcMain.handle('dialog:openFile', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog();
  if (canceled) return null;
  return filePaths[0];
});

ipcMain.handle('save-data', async (event, data) => {
  // Save data to file
  await fs.writeFile('data.json', JSON.stringify(data));
  return { success: true };
});
```

**Pattern 2: send/on (Fire-and-Forget)**

**Renderer**:
```javascript
// preload.js
contextBridge.exposeInMainWorld('electronAPI', {
  sendNotification: (message) => ipcRenderer.send('show-notification', message),
  onUpdateAvailable: (callback) => ipcRenderer.on('update-available', callback)
});

// renderer.js
window.electronAPI.sendNotification('Hello from renderer!');

window.electronAPI.onUpdateAvailable((event, version) => {
  console.log('Update available:', version);
});
```

**Main Process**:
```javascript
const { Notification, ipcMain } = require('electron');

// Receive from renderer
ipcMain.on('show-notification', (event, message) => {
  new Notification({ title: 'App', body: message }).show();
});

// Send to renderer
function notifyUpdate(version) {
  mainWindow.webContents.send('update-available', version);
}
```

**Example to Build**:
- File manager app demonstrating:
  - invoke/handle: File operations (open, save, read, write)
  - invoke/handle: App info (version, path, platform)
  - invoke/handle: Dialog operations
  - send/on: Real-time notifications
  - send/on: Progress updates
  - Main → Renderer: Status updates, events
- Features:
  - File picker with preview
  - Save file dialog
  - Read/write operations
  - Progress bars for long operations
  - System notifications
  - Error handling and validation

---

### 3.2 Main Process ↔ React App Communication

**Status**: ⏳ TODO

**Description**: Integrating Electron IPC with React application patterns.

**Key Concepts**:
- React hooks for IPC communication
- State management with Electron data
- Event listener cleanup in useEffect
- Context API for global Electron API access
- Handling async operations in React

**Implementation**:

**Custom Hooks**:
```javascript
// useElectronIPC.js
import { useState, useEffect } from 'react';

export function useElectronInvoke(channel, defaultValue = null) {
  const [data, setData] = useState(defaultValue);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const invoke = async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const result = await window.electronAPI[channel](...args);
      setData(result);
      return result;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error, invoke };
}

export function useElectronListener(channel, callback) {
  useEffect(() => {
    const unsubscribe = window.electronAPI[channel](callback);
    return () => unsubscribe?.();
  }, [channel, callback]);
}
```

**React Component**:
```javascript
import { useState, useEffect } from 'react';
import { useElectronInvoke, useElectronListener } from './useElectronIPC';

function FileManager() {
  const [files, setFiles] = useState([]);
  const { data: appVersion, invoke: getVersion } = useElectronInvoke('getAppVersion');

  // Listen for file changes from main process
  useElectronListener('file-changed', (event, filePath) => {
    console.log('File changed:', filePath);
    loadFiles(); // Reload file list
  });

  async function openFile() {
    try {
      const filePath = await window.electronAPI.openFile();
      if (filePath) {
        const content = await window.electronAPI.readFile(filePath);
        setFiles(prev => [...prev, { path: filePath, content }]);
      }
    } catch (error) {
      console.error('Failed to open file:', error);
    }
  }

  useEffect(() => {
    getVersion(); // Load app version on mount
  }, []);

  return (
    <div>
      <h1>File Manager</h1>
      <p>App version: {appVersion}</p>
      <button onClick={openFile}>Open File</button>
      <ul>
        {files.map((file, index) => (
          <li key={index}>{file.path}</li>
        ))}
      </ul>
    </div>
  );
}
```

**Electron Context Provider**:
```javascript
// ElectronContext.jsx
import React, { createContext, useContext } from 'react';

const ElectronContext = createContext(null);

export function ElectronProvider({ children }) {
  const electronAPI = window.electronAPI;

  if (!electronAPI) {
    console.warn('Electron API not available');
  }

  return (
    <ElectronContext.Provider value={electronAPI}>
      {children}
    </ElectronContext.Provider>
  );
}

export function useElectron() {
  const context = useContext(ElectronContext);
  if (!context) {
    throw new Error('useElectron must be used within ElectronProvider');
  }
  return context;
}
```

**Example to Build**:
- Full Electron + React app:
  - File browser with React UI
  - Custom hooks for IPC
  - Context provider for Electron APIs
  - State management with Electron data
  - Real-time updates from main process
  - Error boundaries for IPC errors
  - Loading states for async operations
- Features:
  - File operations (CRUD)
  - Settings management
  - System notifications
  - Auto-updater integration
  - Native dialogs
  - Tray icon with menu

---

### 3.3 Advanced IPC Patterns

**Status**: ⏳ TODO (Advanced)

**Description**: Advanced patterns for complex Electron applications.

**Patterns to Demonstrate**:

**1. IPC Request Queue**:
```javascript
class IPCQueue {
  constructor() {
    this.queue = [];
    this.processing = false;
  }

  async add(channel, ...args) {
    return new Promise((resolve, reject) => {
      this.queue.push({ channel, args, resolve, reject });
      this.process();
    });
  }

  async process() {
    if (this.processing || this.queue.length === 0) return;

    this.processing = true;
    const { channel, args, resolve, reject } = this.queue.shift();

    try {
      const result = await ipcRenderer.invoke(channel, ...args);
      resolve(result);
    } catch (error) {
      reject(error);
    } finally {
      this.processing = false;
      this.process(); // Process next
    }
  }
}
```

**2. IPC with Timeout**:
```javascript
async function invokeWithTimeout(channel, timeout = 5000, ...args) {
  return Promise.race([
    ipcRenderer.invoke(channel, ...args),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('IPC timeout')), timeout)
    )
  ]);
}
```

**3. Streaming Data**:
```javascript
// Main process
ipcMain.handle('stream-data', async (event) => {
  for (let i = 0; i < 100; i++) {
    event.sender.send('data-chunk', { index: i, data: generateData() });
    await sleep(100);
  }
  return { complete: true };
});

// Renderer
window.electronAPI.onDataChunk((event, chunk) => {
  processChunk(chunk);
});
await window.electronAPI.streamData();
```

**4. Bidirectional Streams**:
```javascript
// For real-time two-way communication
// Use case: Chat, live collaboration, progress updates with cancel
```

**Example to Build**:
- Advanced IPC demo app showing:
  - Request queue for rate limiting
  - Timeout handling
  - Retry logic
  - Streaming large datasets
  - Cancellable operations
  - Progress reporting with two-way communication
  - Error recovery strategies

---

## Security Best Practices

### Context Isolation & Preload Scripts

**Always use this pattern**:

```javascript
// main.js
const win = new BrowserWindow({
  webPreferences: {
    preload: path.join(__dirname, 'preload.js'),
    contextIsolation: true,  // MUST be true
    nodeIntegration: false,  // MUST be false
    sandbox: true            // Recommended
  }
});

// preload.js - The ONLY place to use Electron APIs
const { contextBridge, ipcRenderer } = require('electron');

// Expose ONLY what's needed
contextBridge.exposeInMainWorld('electronAPI', {
  // Good: Specific, validated functions
  openFile: () => ipcRenderer.invoke('dialog:openFile'),

  // Bad: Exposing entire ipcRenderer
  // ipcRenderer: ipcRenderer  // NEVER DO THIS
});

// renderer.js - No Electron imports, only use exposed API
window.electronAPI.openFile(); // ✅ Safe
// require('electron') // ❌ Not available (good!)
```

### Input Validation

```javascript
// Main process - ALWAYS validate inputs
ipcMain.handle('save-file', async (event, filePath, content) => {
  // Validate file path
  if (!isValidPath(filePath)) {
    throw new Error('Invalid file path');
  }

  // Sanitize content
  const sanitized = sanitizeContent(content);

  // Check permissions
  if (!hasWritePermission(filePath)) {
    throw new Error('Permission denied');
  }

  await fs.writeFile(filePath, sanitized);
});
```

### Avoid Remote Module

```javascript
// ❌ Old pattern (DANGEROUS - removed in Electron 14+)
const { remote } = require('electron');
const { dialog } = remote;

// ✅ New pattern (SAFE)
// Expose specific functionality via IPC
window.electronAPI.showDialog();
```

---

## Architecture Patterns

### Pattern 1: Main Process as Controller

Main process contains business logic, renderers are pure UI:

```
Main Process (Controller)
  ├── Business Logic
  ├── Data Management
  ├── File System Operations
  └── Window Management
       ↓ IPC
Renderer (View)
  └── UI Only
```

### Pattern 2: Smart Renderers

Renderers have logic, main process is minimal:

```
Main Process (Minimal)
  ├── Window Creation
  └── IPC Routing
       ↓ IPC
Renderer (Smart)
  ├── Business Logic
  ├── State Management
  └── UI
```

### Pattern 3: Shared Service Layer

Common logic in shared modules:

```
Shared Services
  ├── Data Models
  ├── Utilities
  └── Constants

Main Process          Renderer Process
  ├── Uses Services     ├── Uses Services
  └── IPC ←──────────→  └── UI
```

---

## Performance Optimization

### 1. Minimize IPC Calls

```javascript
// ❌ Bad: Multiple calls
for (const item of items) {
  await window.electronAPI.saveItem(item);
}

// ✅ Good: Batch operation
await window.electronAPI.saveItems(items);
```

### 2. Use Appropriate Pattern

```javascript
// For request-response (needs return value)
const result = await ipcRenderer.invoke('get-data');

// For fire-and-forget (no return value needed)
ipcRenderer.send('log-event', data);
```

### 3. Debounce Frequent Events

```javascript
// Renderer
const debouncedSave = debounce((data) => {
  window.electronAPI.saveData(data);
}, 1000);

input.addEventListener('input', () => {
  debouncedSave(input.value);
});
```

---

## Testing Strategies

### Unit Testing IPC

```javascript
// Mock Electron APIs
global.window = {
  electronAPI: {
    openFile: jest.fn().mockResolvedValue('/path/to/file'),
    saveFile: jest.fn().mockResolvedValue({ success: true })
  }
};

// Test component
test('opens file on button click', async () => {
  render(<FileManager />);
  fireEvent.click(screen.getByText('Open File'));

  await waitFor(() => {
    expect(window.electronAPI.openFile).toHaveBeenCalled();
  });
});
```

### Integration Testing

```javascript
// Use Spectron or Playwright for Electron
const { Application } = require('spectron');

describe('Application launch', () => {
  let app;

  beforeEach(async () => {
    app = new Application({
      path: electronPath,
      args: [path.join(__dirname, '..')]
    });
    await app.start();
  });

  afterEach(async () => {
    if (app && app.isRunning()) {
      await app.stop();
    }
  });

  it('opens window', async () => {
    const count = await app.client.getWindowCount();
    expect(count).toBe(1);
  });
});
```

---

## Summary of Examples

| Example | Status | Pattern | Use Case |
|---------|--------|---------|----------|
| Basic IPC | ⏳ TODO | invoke/handle, send/on | File operations, dialogs |
| React + IPC | ⏳ TODO | Custom hooks | React integration |
| Multi-Window | ⏳ TODO | Main relay | Window communication |
| Advanced IPC | ⏳ TODO | Queues, streaming | Complex patterns |
| MessagePort | ⏳ TODO | Direct channel | High-frequency data |

---

## Next Steps

1. Set up basic Electron project with proper security (contextIsolation, preload)
2. Implement file manager with invoke/handle pattern
3. Create React + Electron app with custom IPC hooks
4. Build multi-window app with Main process message relay
5. Demonstrate advanced patterns (streaming, queues, timeouts)
6. Create MessagePort example for direct renderer communication

Each example should demonstrate modern Electron best practices with proper security.
