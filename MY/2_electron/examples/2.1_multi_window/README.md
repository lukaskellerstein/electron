# Example 2.1: Multi-Window Communication

This example demonstrates communication between multiple Electron renderer processes (windows) using the Main process as a message broker.

## What This Example Shows

- Creating multiple BrowserWindows dynamically
- Main process as message broker/relay
- Direct messaging to specific windows
- Broadcasting messages to all windows
- Window lifecycle management
- Window discovery and tracking

## Architecture

```
Renderer 1 (Main Window)
    ↓ ipcRenderer.send()
Main Process (Message Broker)
    - Tracks all windows
    - Routes messages
    - Broadcasts to all
    ↓ webContents.send()
Renderer 2, 3, 4... (Child Windows)
```

## Key Concepts

### Why Can't Renderers Communicate Directly?

**Security & Isolation**:
- Each renderer process is sandboxed
- Prevents one renderer from accessing another's memory
- Malicious code in one window can't affect others

**Main Process as Broker**:
- Single source of truth for window management
- Validates all messages
- Controls routing logic
- Can log/monitor all communication

### Communication Patterns

**1. Direct Messaging**:
```javascript
// Send to specific window
window.electronAPI.sendToWindow('window-2', { type: 'update', data: '...' });
```

**2. Broadcasting**:
```javascript
// Send to all windows (except sender)
window.electronAPI.broadcastMessage({ type: 'event', data: '...' });
```

**3. Window Management**:
```javascript
// Get all windows
const windows = await window.electronAPI.getWindowList();

// Create new window
window.electronAPI.createWindow('child', parentWindowId);

// Close window
window.electronAPI.closeWindow('window-3');
```

## Security

- `contextIsolation: true` - Separate preload from renderer
- `nodeIntegration: false` - No Node.js in renderer
- `sandbox: true` - Enable Chromium sandbox
- `contextBridge` - Safe API exposure
- **Message validation** - Main process validates all messages
- **Window tracking** - Main maintains authoritative window list

## Running

```bash
npm run start:2.1
```

## Usage

1. **Main Window** opens automatically
2. **Create Child Windows**: Click "Create Child Window"
3. **Send Messages**:
   - Select target window from dropdown
   - Enter message
   - Click "Send to Selected Window"
4. **Broadcast**: Click "Broadcast to All Windows"
5. **Manage Windows**: Close windows individually or create more

## Features Demonstrated

### Window Management
- Dynamic window creation
- Window ID tracking
- Window lifecycle events
- Parent-child window relationships

### Messaging
- Point-to-point messaging
- Broadcast messaging
- Message logging
- Message statistics

### UI Features
- Real-time window list
- Message log with direction indicators
- Statistics dashboard
- Responsive layout

## Code Structure

- `main.js` - Main process: window manager & message broker
- `preload.js` - Bridge: exposes IPC APIs safely
- `main.html` - Main window UI
- `child.html` - Child window UI
- `main-renderer.js` - Main window logic
- `child-renderer.js` - Child window logic
- `styles.css` - Shared styles

## Main Process Responsibilities

```javascript
// 1. Track windows
const windows = new Map();

// 2. Route messages
ipcMain.on('send-to-window', (event, { targetWindowId, message }) => {
  const targetWindow = windows.get(targetWindowId);
  targetWindow.webContents.send('message-from-window', message);
});

// 3. Broadcast
ipcMain.on('broadcast-message', (event, message) => {
  windows.forEach((win, id) => {
    if (win.webContents !== event.sender) {
      win.webContents.send('broadcast-received', message);
    }
  });
});

// 4. Lifecycle management
win.on('closed', () => {
  windows.delete(windowId);
  broadcastToAll('window-list-updated', getWindowList());
});
```

## Use Cases

This pattern is perfect for:
- **Multi-window dashboards** - Different views of same data
- **Settings windows** - Sync settings across all windows
- **Collaboration tools** - Multiple users/views in same app
- **Split-screen apps** - Coordinated views
- **Master-detail patterns** - Main list + detail windows

## Learning Points

1. **Renderers are isolated** - Can't communicate directly (by design)
2. **Main process broker** - Single source of truth for routing
3. **Window tracking** - Main process tracks all windows
4. **Message validation** - Main can validate/transform messages
5. **Lifecycle events** - Track window creation/closure
6. **Broadcast pattern** - Efficient one-to-many messaging

## Comparison with Web

In web applications:
- Different browser tabs/windows can't communicate (cross-origin)
- Need server-side relay (WebSocket, SSE, polling)
- Complex setup with authentication

In Electron:
- Main process is built-in message broker
- No network overhead (all in-memory)
- Secure by default (sandboxed renderers)
- Simple API via IPC

## Performance Notes

- **Efficient**: IPC is fast (in-memory)
- **Scalable**: Can handle dozens of windows
- **Main thread**: Message routing is lightweight
- **Serialization**: Messages are serialized (JSON-like)
- **Large data**: For huge datasets, consider MessagePort (see Example 2.2)

## Next Steps

- See Example 2.2 for direct renderer-to-renderer communication using MessagePort (higher performance)
- See Example 3.1 for comprehensive Main ↔ Renderer IPC patterns
