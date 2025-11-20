# Multi-Tab Communication Examples

This directory contains three different implementations for communication between browser tabs/windows, all from the same origin.

## 📁 Files

- **`index.html`** - Comparison dashboard with overview of all three methods
- **`1_broadcast_channel.html`** - BroadcastChannel API implementation
- **`2_localstorage_events.html`** - localStorage events implementation
- **`3_shared_worker.html`** - SharedWorker implementation
- **`shared-worker.js`** - Worker script for SharedWorker example

## 🚀 Quick Start

1. Open `index.html` in your browser
2. Choose a method to try from the comparison dashboard
3. Open the same page in multiple browser tabs
4. Send messages and observe cross-tab communication

## 📊 Methods Comparison

### 1. BroadcastChannel API (Recommended)

**File:** `1_broadcast_channel.html`

**Description:** Modern, purpose-built API for pub/sub messaging between browsing contexts.

**Pros:**
- ✅ Simple and clean API
- ✅ No storage overhead
- ✅ Messages sent to same tab included
- ✅ Good performance
- ✅ No message size limits

**Cons:**
- ❌ Not supported in Safari < 15.4
- ❌ Same-origin only
- ❌ No message persistence

**Use Cases:**
- Real-time chat between tabs
- Synchronized user state
- Multi-tab notifications
- Coordinated actions across tabs

**Example Code:**
```javascript
// Create channel
const channel = new BroadcastChannel('my-channel');

// Send message
channel.postMessage({ type: 'UPDATE', data: 'Hello' });

// Receive messages
channel.onmessage = (event) => {
  console.log('Received:', event.data);
};

// Cleanup
channel.close();
```

### 2. localStorage Events (Legacy)

**File:** `2_localstorage_events.html`

**Description:** Classic approach using storage events, triggered when localStorage is modified.

**Pros:**
- ✅ Excellent browser support (all browsers)
- ✅ Simple to understand
- ✅ Messages persist in localStorage
- ✅ Can inspect in DevTools

**Cons:**
- ❌ Events don't fire in the tab that made the change
- ❌ 5-10MB storage limit
- ❌ Only string data (requires JSON serialization)
- ❌ Not designed for messaging (hack)
- ❌ Potential race conditions

**Use Cases:**
- Legacy browser support
- Persistent state synchronization
- Simple notification system

**Example Code:**
```javascript
// Send message (write to localStorage)
localStorage.setItem('message', JSON.stringify({
  type: 'UPDATE',
  data: 'Hello',
  timestamp: Date.now()
}));

// Receive messages (only fires in OTHER tabs)
window.addEventListener('storage', (event) => {
  if (event.key === 'message' && event.newValue) {
    const data = JSON.parse(event.newValue);
    console.log('Received:', data);
  }
});
```

### 3. SharedWorker (Advanced)

**File:** `3_shared_worker.html`, `shared-worker.js`

**Description:** Centralized worker that acts as a message hub between all connected tabs.

**Pros:**
- ✅ Central state management
- ✅ Can add business logic in worker
- ✅ Worker persists between tabs
- ✅ Built-in connection tracking
- ✅ Can manage shared resources

**Cons:**
- ❌ Not supported in Safari
- ❌ More complex setup
- ❌ Harder to debug
- ❌ Requires separate worker file

**Use Cases:**
- Complex coordination between tabs
- Centralized state management
- Resource pooling (e.g., WebSocket connections)
- Leader election patterns
- Advanced tab orchestration

**Example Code:**

Main page:
```javascript
// Create SharedWorker
const worker = new SharedWorker('shared-worker.js');

// Send message
worker.port.postMessage({ type: 'MESSAGE', data: 'Hello' });

// Receive messages
worker.port.onmessage = (event) => {
  console.log('Received:', event.data);
};

// Start the port
worker.port.start();
```

Worker (shared-worker.js):
```javascript
const connections = new Map();

self.onconnect = (event) => {
  const port = event.ports[0];
  connections.set(port, { /* connection info */ });

  port.onmessage = (messageEvent) => {
    // Broadcast to all other connections
    connections.forEach((conn, otherPort) => {
      if (otherPort !== port) {
        otherPort.postMessage(messageEvent.data);
      }
    });
  };

  port.start();
};
```

## 🎯 Which Method Should You Use?

### Use BroadcastChannel when:
- ✅ You're building a modern web application
- ✅ You need simple, straightforward messaging
- ✅ You don't need to support old browsers
- ✅ You want the cleanest API

**Best for:** Most applications, real-time features, synchronized state

### Use localStorage Events when:
- ✅ You need to support older browsers
- ✅ You want messages to persist
- ✅ You're okay with "other tabs only" limitation
- ✅ Storage overhead is acceptable

**Best for:** Legacy support, simple notifications, persistent sync

### Use SharedWorker when:
- ✅ You need centralized coordination
- ✅ You want to add business logic to messaging
- ✅ You need connection/tab management
- ✅ You're building complex multi-tab features
- ✅ Browser support allows (Chrome, Edge, Firefox)

**Best for:** Complex applications, resource pooling, orchestration

## 🔧 Testing Instructions

### Method 1: BroadcastChannel

1. Open `1_broadcast_channel.html` in multiple tabs
2. Type a message in one tab
3. Click "Send Message"
4. Observe the message appearing in ALL tabs (including the sender)
5. Try "Send Ping" and "Announce Presence" buttons
6. Check console logs for details

### Method 2: localStorage Events

1. Open `2_localstorage_events.html` in multiple tabs
2. Type a message in one tab
3. Click "Send Message"
4. Observe the message appearing in OTHER tabs only (not the sender)
5. Check "Current localStorage State" section
6. Try "Request All Tabs" to see all open tabs respond

### Method 3: SharedWorker

1. Open `3_shared_worker.html` in multiple tabs
2. Wait for "Worker Status" to show "Connected"
3. Observe "Connected Tabs" list updating
4. Type a message and send
5. Observe messages in all tabs
6. Close a tab and watch connection count update

**Note:** SharedWorker requires a local server or browser support. If it doesn't work:
- Try Chrome or Edge (best support)
- Check browser DevTools → Application → Shared Workers
- Firefox may have limited support

## 🐛 Troubleshooting

### BroadcastChannel not working?
- Check browser compatibility (Safari < 15.4 not supported)
- Ensure same origin (protocol, domain, port must match)
- Check console for errors

### localStorage Events not firing?
- Remember: events only fire in OTHER tabs, not the sender
- Check if localStorage is enabled (private browsing may disable it)
- Ensure same origin

### SharedWorker not working?
- Check browser support (Safari doesn't support it)
- Look for errors in: DevTools → Application → Shared Workers
- Ensure worker file path is correct
- Try Chrome or Edge for best results

## 📚 Browser Support

| Method | Chrome | Edge | Firefox | Safari | IE |
|--------|--------|------|---------|--------|-----|
| BroadcastChannel | ✅ 54+ | ✅ 79+ | ✅ 38+ | ✅ 15.4+ | ❌ |
| localStorage Events | ✅ All | ✅ All | ✅ All | ✅ All | ✅ 8+ |
| SharedWorker | ✅ 4+ | ✅ 79+ | ✅ 29+ | ❌ | ❌ |

## 🔗 Related Documentation

- [BroadcastChannel API - MDN](https://developer.mozilla.org/en-US/docs/Web/API/BroadcastChannel)
- [Storage Events - MDN](https://developer.mozilla.org/en-US/docs/Web/API/Window/storage_event)
- [SharedWorker - MDN](https://developer.mozilla.org/en-US/docs/Web/API/SharedWorker)

## 💡 Key Takeaways

1. **BroadcastChannel is the modern, recommended approach** for most use cases
2. **localStorage Events is the fallback** for older browser support
3. **SharedWorker is for advanced scenarios** requiring centralized coordination
4. All three methods are **same-origin only** (same protocol, domain, and port)
5. Each method has different characteristics for **message delivery** (same tab vs other tabs)
6. Consider **browser support requirements** when choosing a method

## 🎓 Learning Path

1. Start with **BroadcastChannel** (simplest and most practical)
2. Explore **localStorage Events** to understand limitations
3. Study **SharedWorker** for advanced patterns
4. Compare all three side-by-side using the dashboard

## 📝 Next Steps

After understanding these methods, you can:
- Implement multi-tab chat applications
- Build synchronized state management
- Create collaborative features
- Design robust offline-first applications
- Coordinate complex multi-window workflows

## 🤝 Contributing

Feel free to:
- Report issues or bugs
- Suggest improvements
- Add more examples
- Improve documentation

---

**Part of Web Communication Patterns Tutorial**
