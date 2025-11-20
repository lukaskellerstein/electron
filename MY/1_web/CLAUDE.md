# Web Communication Patterns Tutorial

This tutorial demonstrates various web communication patterns for browser-based applications. Each section includes detailed explanations and practical examples.

## Table of Contents

1. [Same Window Communication](#1-same-window-communication)
2. [Same Window, Different Contexts](#2-same-window-different-contexts)
3. [Different Windows/Tabs](#3-different-windowstabs)

---

## 1. Same Window Communication

Communication within a single browser window/tab where all code runs in the same JavaScript execution context.

### 1.1 Simple PostMessage + Custom Events

**Status**: ✅ Implemented (`1_simple`, `2_react`)

**Description**: Demonstrates basic event communication within the same window using:

- `window.postMessage()` - Standard message passing (overkill for same-window)
- `MessageEvent` - Custom events with `data` property
- `CustomEvent` - Custom events with `detail` property

**Key Concepts**:

- Event listeners and dispatchers in same context
- Difference between MessageEvent and CustomEvent
- Event propagation within single window
- Multiple event listeners for same event type

**Implementation Details**:

- `1_simple`: Vanilla JavaScript with external script + inline script
- `2_react`: React implementation using useEffect hooks
- Both demonstrate that postMessage is overkill for same-window communication
- Custom events are better for decoupled component communication

**Use Cases**:

- Component-to-component communication without direct references
- Event bus patterns
- Loosely coupled architecture
- Testing and learning event APIs

**Files**:

```
1_simple/
  ├── index.html       # Inline script with event listeners
  ├── index.js         # External script with event listeners
  └── README.md

2_react/
  ├── index.html       # HTML with inline script listeners
  ├── src/
  │   ├── main.jsx     # React entry point
  │   ├── App.jsx      # Main component with two useEffect hooks
  │   └── App.css      # Styling
  ├── package.json
  ├── vite.config.js
  └── README.md
```

---

## 2. Same Window, Different Contexts

Communication between the main window and embedded/worker contexts that are controlled by the main window but run in separate execution contexts.

### 2.1 iframe ↔ Parent Window

**Status**: ⏳ TODO

**Description**: Parent page communicating with embedded iframe using `postMessage` API. This is the PRIMARY use case for `window.postMessage()`.

**Key Concepts**:

- Cross-origin communication (if iframe is from different domain)
- Same-origin communication (if iframe is from same domain)
- Security: Always verify `event.origin`
- Bidirectional communication (parent ↔ iframe)
- `targetWindow.postMessage(message, targetOrigin)`
- Access iframe via `iframe.contentWindow`
- Access parent from iframe via `window.parent`

**Implementation Requirements**:

**Parent Window**:

```javascript
// Get iframe reference
const iframe = document.getElementById("myIframe");

// Send message to iframe
iframe.contentWindow.postMessage(
  {
    type: "GREETING",
    payload: "Hello from parent",
  },
  "https://iframe-domain.com"
); // Specific origin for security

// Receive messages from iframe
window.addEventListener("message", (event) => {
  // SECURITY: Always verify origin
  if (event.origin !== "https://iframe-domain.com") return;

  console.log("Message from iframe:", event.data);
});
```

**Iframe**:

```javascript
// Receive messages from parent
window.addEventListener("message", (event) => {
  // SECURITY: Always verify origin
  if (event.origin !== "https://parent-domain.com") return;

  console.log("Message from parent:", event.data);

  // Send response back to parent
  window.parent.postMessage(
    {
      type: "RESPONSE",
      payload: "Message received!",
    },
    event.origin
  );
});
```

**Example to Build**:

- Parent page with embedded iframe
- Chat interface between parent and iframe
- Message history display in both contexts
- Origin verification demonstration
- Security warnings for incorrect origins
- Support for same-origin and cross-origin scenarios

**Security Considerations**:

- Always use specific origin, never `'*'` in production
- Validate `event.origin` before processing messages
- Validate message structure and content
- Be aware of XSS risks

---

### 2.2 Web Workers

**Status**: ⏳ TODO

**Description**: Offload heavy computation to background threads without blocking the UI. Workers run in separate thread but are controlled by main window.

**Key Concepts**:

- Dedicated Workers (one-to-one with creator)
- Shared Workers (shared across multiple tabs/windows)
- Worker isolation (no DOM access)
- Message passing via `postMessage()` and `onmessage`
- Transferable objects for large data (ArrayBuffers)
- Worker lifecycle: create, message, terminate

**Implementation Requirements**:

**Main Thread**:

```javascript
// Create worker
const worker = new Worker("worker.js");

// Send message to worker
worker.postMessage({
  type: "CALCULATE",
  data: largeDataset,
});

// Receive messages from worker
worker.onmessage = (event) => {
  console.log("Result from worker:", event.data);
};

// Handle errors
worker.onerror = (error) => {
  console.error("Worker error:", error);
};

// Terminate when done
worker.terminate();
```

**Worker (worker.js)**:

```javascript
// Listen for messages from main thread
self.onmessage = (event) => {
  const { type, data } = event.data;

  switch (type) {
    case "CALCULATE":
      const result = heavyCalculation(data);
      // Send result back
      self.postMessage({ type: "RESULT", result });
      break;

    case "TERMINATE":
      self.close(); // Worker terminates itself
      break;
  }
};

function heavyCalculation(data) {
  // CPU-intensive operation
  return processedData;
}
```

**Example to Build**:

- Main page with task controls
- Multiple worker types:
  - Math Worker (prime numbers, fibonacci)
  - Image Worker (filters, transformations)
  - Data Worker (sorting, filtering large datasets)
- Progress reporting from workers
- Cancel running tasks
- Worker pool management
- Transferable objects demo
- Performance comparison (with/without workers)

**Use Cases**:

- Heavy calculations
- Image/video processing
- Large data parsing (CSV, JSON)
- Cryptographic operations
- Real-time data processing

---

## 3. Different Windows/Tabs

Communication between separate browser windows or tabs. Each window/tab has its own JavaScript execution context.

### 3.1 Multiple Browser Tabs (Same Origin)

**Status**: ⏳ TODO

**Description**: Communication between multiple tabs/windows from the same origin using `BroadcastChannel` or `localStorage` events.

**Key Concepts**:

- Same-origin policy applies
- Multiple communication methods available
- Tabs are completely separate execution contexts
- No direct reference to other tabs

**Method 1: BroadcastChannel API** (Recommended)

```javascript
// Create channel (same name in all tabs)
const channel = new BroadcastChannel("my-channel");

// Send message to all tabs
channel.postMessage({
  type: "UPDATE",
  data: "Hello from tab 1",
});

// Receive messages from other tabs
channel.onmessage = (event) => {
  console.log("Message from another tab:", event.data);
};

// Cleanup
channel.close();
```

**Method 2: localStorage Events**

```javascript
// Tab 1: Write to localStorage
localStorage.setItem(
  "message",
  JSON.stringify({
    timestamp: Date.now(),
    data: "Hello from tab 1",
  })
);

// Tab 2: Listen for storage events (doesn't fire in same tab)
window.addEventListener("storage", (event) => {
  if (event.key === "message") {
    const message = JSON.parse(event.newValue);
    console.log("Message from another tab:", message);
  }
});
```

**Method 3: SharedWorker**

```javascript
// Create shared worker (shared across tabs)
const worker = new SharedWorker("shared-worker.js");

// Send message
worker.port.postMessage({ type: "HELLO", tab: "Tab 1" });

// Receive messages
worker.port.onmessage = (event) => {
  console.log("Message:", event.data);
};

// Start the port
worker.port.start();
```

**Example to Build**:

- Multi-tab chat application
- Synchronized state across tabs
- Leader election (one tab becomes master)
- Shared shopping cart
- Real-time notifications across tabs
- Tab presence detection (which tabs are open)
- Comparison of all three methods

**Use Cases**:

- Synchronized user state
- Real-time collaboration
- Single sign-on/sign-out across tabs
- Shared resources management
- Cross-tab notifications

---

### 3.2 Popup Windows

**Status**: ⏳ TODO

**Description**: Parent window opens popup and communicates using `postMessage` and `window.opener` reference.

**Key Concepts**:

- `window.open()` returns reference to popup
- Popup can access parent via `window.opener`
- Bidirectional communication via `postMessage`
- Same-origin or cross-origin supported
- Security: Always verify `event.origin`

**Implementation Requirements**:

**Parent Window**:

```javascript
// Open popup
const popup = window.open("popup.html", "myPopup", "width=600,height=400");

// Send message to popup
popup.postMessage(
  {
    type: "INIT",
    data: "Hello from parent",
  },
  "*"
); // Use specific origin in production

// Receive messages from popup
window.addEventListener("message", (event) => {
  if (event.source === popup) {
    console.log("Message from popup:", event.data);
  }
});

// Check if popup is closed
const checkClosed = setInterval(() => {
  if (popup.closed) {
    console.log("Popup was closed");
    clearInterval(checkClosed);
  }
}, 1000);
```

**Popup Window**:

```javascript
// Check if opened as popup
if (window.opener) {
  console.log("Opened as popup");

  // Send message to parent
  window.opener.postMessage(
    {
      type: "READY",
      data: "Popup is ready",
    },
    "*"
  ); // Use specific origin in production

  // Receive messages from parent
  window.addEventListener("message", (event) => {
    if (event.source === window.opener) {
      console.log("Message from parent:", event.data);
    }
  });
}

// Close popup
function closeMe() {
  window.close();
}
```

**Example to Build**:

- Login popup (OAuth flow simulation)
- Settings dialog in popup
- File picker popup
- Preview window
- Chat with parent window
- Payment form in popup
- Features:
  - Bidirectional messaging
  - Popup lifecycle management
  - Close detection
  - Position and size control
  - Focus management

**Use Cases**:

- OAuth authentication flows
- Payment processing
- Settings dialogs
- File/image selection
- Preview/details windows
- Third-party integrations

---

### 3.3 Multiple Windows in Multi-Window App

**Status**: ⏳ TODO

**Description**: Multiple browser windows that communicate with each other, creating a multi-window application experience.

**Key Concepts**:

- Each window is completely separate
- No direct references between windows
- Uses same techniques as multiple tabs
- Window management and coordination
- Leader/master window pattern

**Implementation Requirements**:

**Using BroadcastChannel**:

```javascript
const channel = new BroadcastChannel("app-channel");

// Announce this window
channel.postMessage({
  type: "WINDOW_OPENED",
  windowId: generateId(),
  windowType: "main", // or 'detail', 'settings', etc.
});

// Listen for other windows
channel.onmessage = (event) => {
  switch (event.data.type) {
    case "WINDOW_OPENED":
      console.log("New window opened:", event.data.windowId);
      break;
    case "DATA_UPDATE":
      updateLocalData(event.data.payload);
      break;
  }
};

// Open new window
function openDetailWindow() {
  window.open("/detail.html", "_blank", "width=800,height=600");
}
```

**Window Manager Pattern**:

```javascript
class WindowManager {
  constructor() {
    this.windowId = generateId();
    this.channel = new BroadcastChannel("window-manager");
    this.otherWindows = new Map();
    this.isLeader = false;

    this.init();
  }

  init() {
    // Announce presence
    this.broadcast({ type: "HELLO", windowId: this.windowId });

    // Listen for messages
    this.channel.onmessage = (event) => this.handleMessage(event);

    // Leader election
    this.electLeader();

    // Cleanup on close
    window.addEventListener("beforeunload", () => {
      this.broadcast({ type: "GOODBYE", windowId: this.windowId });
    });
  }

  broadcast(message) {
    this.channel.postMessage(message);
  }

  electLeader() {
    // Simple leader election logic
    // First window becomes leader
  }

  handleMessage(event) {
    const { type, windowId } = event.data;

    if (windowId === this.windowId) return; // Ignore own messages

    switch (type) {
      case "HELLO":
        this.otherWindows.set(windowId, Date.now());
        break;
      case "GOODBYE":
        this.otherWindows.delete(windowId);
        break;
    }
  }
}

const windowManager = new WindowManager();
```

**Example to Build**:

- Multi-window dashboard application
  - Main window: Overview/control center
  - Detail windows: Specific data views
  - Settings window: Configuration
- Features:
  - Window manager tracking all windows
  - Leader election (one window coordinates)
  - Synchronized state across windows
  - Open/close windows dynamically
  - Window-specific roles
  - Data distribution
  - Window recovery (reopen closed windows)
- Use Cases Demonstrated:
  - Trading platform (charts in separate windows)
  - Video editing (timeline + preview windows)
  - IDE-like experience (multiple editor windows)
  - Monitoring dashboard (multiple data views)

**Use Cases**:

- Professional desktop-like web apps
- Trading platforms with multiple monitors
- Video editing interfaces
- Development tools and IDEs
- Monitoring dashboards
- Multi-screen presentations

---

## Implementation Guidelines

### Security Best Practices

1. **postMessage Security**:

   - Always specify target origin, never use `'*'` in production
   - Always verify `event.origin` before processing
   - Validate message structure and content
   - Be aware of XSS vulnerabilities

2. **Worker Security**:

   - Workers can't access DOM (security by design)
   - Be careful with imported scripts
   - Validate data from workers

3. **Storage Security**:
   - localStorage is accessible by any script (XSS risk)
   - Don't store sensitive data
   - Validate data before parsing

### Performance Considerations

1. **Message Size**:

   - Structured cloning has overhead
   - Use Transferable objects for large data
   - Consider compression for large payloads

2. **Worker Management**:

   - Startup overhead - reuse workers when possible
   - Worker pool for parallel tasks
   - Terminate workers when done

3. **Caching Strategy**:
   - Balance between freshness and performance
   - Implement cache eviction policies
   - Monitor cache size

### Testing Checklist

For each implementation:

- [ ] Messages sent successfully
- [ ] Messages received correctly
- [ ] Origin verification works (where applicable)
- [ ] Error handling in place
- [ ] Memory leaks checked (cleanup listeners)
- [ ] Edge cases handled (closed windows, terminated workers)
- [ ] Security validated

---

## Summary of Examples

| Example             | Status  | Type              | Use Case                   |
| ------------------- | ------- | ----------------- | -------------------------- |
| 1_simple            | ✅ Done | Same Window       | Basic events, learning     |
| 2_react             | ✅ Done | Same Window       | React event patterns       |
| 3_different_windows | ✅ Done | Different Tabs    | Multi-tab sync (3 methods) |
| 4_iframe            | ⏳ TODO | Different Context | Embedded content           |
| 5_web_workers       | ⏳ TODO | Different Context | Heavy computation          |
| 6_service_worker    | ⏳ TODO | Different Context | Offline-first PWA          |
| 7_popup             | ⏳ TODO | Different Window  | OAuth, dialogs             |
| 8_multi_window      | ⏳ TODO | Multiple Windows  | Desktop-like apps          |

---

## Next Steps

1. Implement iframe communication example (most important postMessage use case)
2. Create web workers examples (CPU-intensive tasks)
3. Build service worker PWA example
4. Create popup window example (OAuth simulation)
5. Build multi-window application example

Each example should be self-contained and runnable with minimal setup.
