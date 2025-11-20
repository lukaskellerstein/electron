# Quick Start Guide

This guide helps you get started with the Electron Communication Patterns tutorial.

## Prerequisites

- Node.js (v18 or higher)
- npm (v9 or higher)
- Basic knowledge of JavaScript and Electron

## Installation & Running

Each example is a **standalone project** with its own dependencies. You need to install and run each one separately.

### Example 1.2: Renderer Internal Communication

Learn about EventEmitter for component communication within a single renderer.

```bash
cd examples/1.2_renderer_internal
npm install
npm start
```

**What to try**:
1. Update the profile (username/email)
2. Add todos with different priorities
3. Change theme or language settings
4. Watch the event log to see how components communicate
5. Check listener statistics

---

### Example 2.1: Multi-Window Communication

Learn how multiple windows communicate via the Main process.

```bash
cd examples/2.1_multi_window
npm install
npm start
```

**What to try**:
1. Create multiple child windows
2. Send messages to specific windows
3. Broadcast messages to all windows
4. Close and create windows dynamically
5. Watch messages flow between windows

---

### Example 3.1: Basic IPC (File Manager)

Learn the fundamental IPC patterns: invoke/handle and send/on.

```bash
cd examples/3.1_basic_ipc
npm install
npm start
```

**What to try**:
1. Open a text file using the file dialog
2. Edit the content and save it
3. Try "Save As" to create a new file
4. Start a long operation and watch the progress
5. Cancel the operation
6. Observe real-time status updates from Main process

---

## Project Structure

```
2_electron/
├── examples/
│   ├── 1.2_renderer_internal/     ← Standalone project
│   │   ├── package.json
│   │   ├── main.js
│   │   ├── preload.js
│   │   ├── index.html
│   │   ├── renderer.js
│   │   └── README.md
│   │
│   ├── 2.1_multi_window/          ← Standalone project
│   │   ├── package.json
│   │   ├── main.js
│   │   ├── preload.js
│   │   ├── main.html
│   │   ├── child.html
│   │   ├── main-renderer.js
│   │   ├── child-renderer.js
│   │   ├── styles.css
│   │   └── README.md
│   │
│   └── 3.1_basic_ipc/             ← Standalone project
│       ├── package.json
│       ├── main.js
│       ├── preload.js
│       ├── index.html
│       ├── renderer.js
│       ├── styles.css
│       └── README.md
│
├── README.md                      ← Project overview
├── CLAUDE.md                      ← Full tutorial documentation
├── PROJECT_STATUS.md              ← Implementation status
└── QUICKSTART.md                  ← This file
```

## Key Concepts

### Security First

All examples follow modern Electron security best practices:

- ✅ **Context Isolation**: `contextIsolation: true`
- ✅ **No Node Integration**: `nodeIntegration: false`
- ✅ **Sandbox**: `sandbox: true`
- ✅ **Context Bridge**: Safe API exposure via `contextBridge`
- ✅ **Input Validation**: Main process validates all messages

### Communication Patterns

**1. Renderer Internal (EventEmitter)**
```javascript
// Emit event
window.eventBus.emit('data-updated', { id: 1, name: 'Test' });

// Listen for event
window.eventBus.on('data-updated', (data) => {
  console.log('Data:', data);
});
```

**2. Multi-Window (Main as Broker)**
```javascript
// Renderer 1 → Main → Renderer 2
window.electronAPI.sendToWindow('window-2', { message: 'Hello' });

// Listen for messages
window.electronAPI.onMessageFromWindow(({ senderId, message }) => {
  console.log(`Message from ${senderId}:`, message);
});
```

**3. Basic IPC (invoke/handle, send/on)**
```javascript
// Pattern 1: invoke/handle (request-response)
const result = await window.electronAPI.readFile(filePath);

// Pattern 2: send/on (fire-and-forget)
window.electronAPI.logEvent({ type: 'info', message: 'Test' });

// Pattern 3: Main → Renderer (push updates)
window.electronAPI.onProgress((data) => {
  console.log('Progress:', data.progress);
});
```

## Troubleshooting

### DevTools Autofill Errors

You may see these errors in the console:
```
Request Autofill.enable failed
Request Autofill.setAddresses failed
```

**These are harmless DevTools warnings and can be safely ignored.**

### Module Not Found

If you get "Cannot find module 'electron'":
```bash
cd examples/[example-name]
npm install
```

### Port Already in Use

If Electron won't start, another instance might be running:
```bash
# Linux/Mac
pkill -f electron

# Windows
taskkill /F /IM electron.exe
```

## Next Steps

1. **Start with Example 1.2** - Simplest pattern
2. **Move to Example 2.1** - Multi-window concepts
3. **Explore Example 3.1** - Core IPC patterns
4. **Read CLAUDE.md** - Deep dive into theory
5. **Check example READMEs** - Detailed explanations

## Learning Path

### Beginner
1. Run Example 1.2 - Understand EventEmitter
2. Read its README - Learn the concepts
3. Experiment with the code - Change components

### Intermediate
1. Run Example 2.1 - See multi-window in action
2. Study main.js - Understand message routing
3. Try creating 5+ windows - Test scalability

### Advanced
1. Run Example 3.1 - Master IPC patterns
2. Study all three patterns (invoke/handle, send/on, Main→Renderer)
3. Read CLAUDE.md for security best practices

## Documentation

- **README.md** - Project overview and features
- **CLAUDE.md** - Complete tutorial with theory and patterns
- **PROJECT_STATUS.md** - Implementation status and roadmap
- **examples/*/README.md** - Individual example documentation

## Support

If you encounter issues:
1. Check the example's README
2. Review CLAUDE.md for concepts
3. Examine the code - it's well-commented
4. Check Electron documentation

## What's Next?

Future examples (not yet implemented):
- **Example 2.2**: MessagePort for direct renderer communication
- **Example 3.2**: React + Electron integration with custom hooks
- **Example 3.3**: Advanced IPC patterns (queues, timeouts, streaming)

Happy learning! 🚀
