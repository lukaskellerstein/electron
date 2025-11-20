# Electron Communication Patterns Tutorial

This repository contains a comprehensive tutorial demonstrating various communication patterns in Electron applications, from basic IPC to advanced multi-window scenarios.

**Each example is a standalone project** with its own `package.json`, dependencies, and documentation.

## Project Structure

```
.
├── examples/
│   ├── 1.2_renderer_internal/    # ✅ Node.js EventEmitter within renderer
│   ├── 2.1_multi_window/         # ✅ Multi-window communication via Main
│   ├── 2.2_messageport/          # ✅ Direct renderer-to-renderer via MessagePort
│   ├── 3.1_basic_ipc/            # ✅ Basic Main ↔ Renderer IPC (File Manager)
│   ├── 3.2_react_ipc/            # ⏳ React + Electron with custom hooks
│   └── 3.3_advanced_ipc/         # ✅ Advanced patterns (queues, streaming)
├── CLAUDE.md                     # Full tutorial documentation
├── PROJECT_STATUS.md             # Implementation status and progress
├── QUICKSTART.md                 # Quick start guide
└── README.md                     # This file
```

## Running Examples

Each example is a **standalone project**. Navigate to the example directory and run it:

```bash
# Example 1.2: Renderer Internal Communication
cd examples/1.2_renderer_internal
npm install
npm start

# Example 2.1: Multi-Window Communication
cd examples/2.1_multi_window
npm install
npm start

# Example 3.1: Basic IPC (File Manager)
cd examples/3.1_basic_ipc
npm install
npm start
```

Note: Examples 2.2, 3.2, and 3.3 are not yet implemented.

## Security Principles

All examples follow modern Electron security best practices:

- ✅ `contextIsolation: true` - Isolate preload context from renderer
- ✅ `nodeIntegration: false` - Disable Node.js in renderer
- ✅ `sandbox: true` - Enable Chromium sandbox
- ✅ `contextBridge` - Safe API exposure to renderer
- ✅ Input validation - All IPC messages validated
- ✅ No remote module - Use IPC instead

## Examples Overview

### ✅ 1.2 Renderer Internal Communication
**Status**: Complete | [View README](examples/1.2_renderer_internal/README.md)

Demonstrates using Node.js EventEmitter for component communication within a single renderer process.

**Features**:
- User Profile, Todo Manager, Settings components
- EventEmitter pub/sub pattern
- Real-time event log and statistics
- Safe exposure via contextBridge

**Quick Start**:
```bash
cd examples/1.2_renderer_internal
npm install
npm start
```

---

### ✅ 2.1 Multi-Window Communication
**Status**: Complete | [View README](examples/2.1_multi_window/README.md)

Shows how multiple renderer processes communicate through the Main process as a message broker.

**Features**:
- Dynamic window creation and management
- Point-to-point messaging
- Broadcasting to all windows
- Window lifecycle tracking
- Real-time window list updates

**Quick Start**:
```bash
cd examples/2.1_multi_window
npm install
npm start
```

---

### ✅ 3.1 Basic IPC (File Manager)
**Status**: Complete | [View README](examples/3.1_basic_ipc/README.md)

Complete file manager demonstrating invoke/handle and send/on patterns for Main ↔ Renderer communication.

**Features**:
- File operations (read, write, save, dialogs)
- invoke/handle pattern (request-response)
- send/on pattern (fire-and-forget)
- Main → Renderer push updates
- Progress tracking for long operations

**Quick Start**:
```bash
cd examples/3.1_basic_ipc
npm install
npm start
```

---

### ✅ 2.2 MessagePort Communication
**Status**: Complete | [View README](examples/2.2_messageport/README.md)

Advanced pattern for direct renderer-to-renderer communication using MessagePort for high-frequency data.

**Features**:
- Direct peer-to-peer renderer communication
- Performance comparison: MessagePort vs Relay
- High-frequency message handling
- MessageChannel setup by Main process
- ~3x faster than traditional relay

**Quick Start**:
```bash
cd examples/2.2_messageport
npm install
npm start
```

---

### ⏳ 3.2 React + IPC
**Status**: Not Implemented

Integration of Electron IPC with React, including custom hooks, Context API, and state management.

---

### ✅ 3.3 Advanced IPC
**Status**: Complete | [View README](examples/3.3_advanced_ipc/README.md)

Advanced patterns including request queues, timeouts, retry logic, streaming, and cancellable operations.

**Features**:
- Timeout handling for operations
- Retry logic with exponential backoff
- Data streaming with progress
- Cancellable long-running operations
- Batch processing with progress
- Rate limiting (5 req/sec)
- Client-side request queue

**Quick Start**:
```bash
cd examples/3.3_advanced_ipc
npm install
npm start
```

## Documentation

See [CLAUDE.md](./CLAUDE.md) for complete tutorial with detailed explanations, architecture patterns, and best practices.
