# Web API Communication Tutorial

This tutorial demonstrates various Web API communication patterns for modern web applications. Each section includes detailed explanations and requirements for implementation.

## Table of Contents

1. [Window postMessage API](#1-window-postmessage-api)
2. [Main Process with React App Communication](#2-main-process-with-react-app-communication)
3. [Main Process + Web Workers](#3-main-process--web-workers)
4. [React App + Web Workers](#4-react-app--web-workers)
5. [Service Worker API](#5-service-worker-api)

---

## 1. Window postMessage API

### Overview

The `Window.postMessage()` method enables secure cross-origin communication between Window objects (e.g., between a page and an iframe, popup, or opener window).

### Key Concepts

- **Sender**: Uses `targetWindow.postMessage(message, targetOrigin, [transfer])`
- **Receiver**: Listens to `message` event with `window.addEventListener('message', handler)`
- **Security**: Always verify `event.origin` to prevent security vulnerabilities
- **Data**: Messages are automatically serialized/deserialized (structured clone algorithm)

### Implementation Requirements

#### Parent Window (Main Page)

```javascript
// Send message to iframe
iframe.contentWindow.postMessage(
  {
    type: "GREETING",
    payload: "Hello from parent",
  },
  "https://example.com"
); // Specific origin for security

// Receive messages from iframe
window.addEventListener("message", (event) => {
  // SECURITY: Always verify origin
  if (event.origin !== "https://example.com") return;

  console.log("Received from iframe:", event.data);
});
```

#### Child Window (Iframe)

```javascript
// Receive messages from parent
window.addEventListener("message", (event) => {
  // SECURITY: Always verify origin
  if (event.origin !== "https://parent-domain.com") return;

  console.log("Received from parent:", event.data);

  // Send response back to parent
  event.source.postMessage(
    {
      type: "RESPONSE",
      payload: "Message received!",
    },
    event.origin
  );
});
```

### Sample Project Requirements

**Project: Parent-Iframe Chat Application**

Create an HTML page with:

1. A main page with a text input and send button
2. An embedded iframe showing received messages
3. The iframe can also send messages back to the parent
4. Display all messages in both windows with timestamps
5. Include origin verification for security
6. Style both windows to clearly show the communication flow

**Features to Implement:**

- Message history display
- Clear messages button
- Color-coded messages (parent vs iframe)
- Error handling for invalid origins
- Support for different message types (text, JSON objects)

---

## 2. Main Process with React App Communication

### Overview

In a React application, the "main process" typically refers to the main JavaScript context. Communication patterns include:

- Props and callbacks (parent-child)
- Context API (global state)
- Custom events
- State management libraries

### Key Concepts

- **Props Down, Events Up**: Standard React pattern
- **Context API**: For avoiding prop drilling
- **Custom Events**: For non-hierarchical communication
- **Refs**: For imperative communication

### Implementation Requirements

#### Using Context API

```javascript
// Create Context
const AppContext = React.createContext();

// Provider (Main Process)
function App() {
  const [sharedState, setSharedState] = useState({});

  const contextValue = {
    state: sharedState,
    sendMessage: (msg) =>
      setSharedState((prev) => ({
        ...prev,
        messages: [...(prev.messages || []), msg],
      })),
  };

  return (
    <AppContext.Provider value={contextValue}>
      <ParentComponent />
      <ChildComponent />
    </AppContext.Provider>
  );
}

// Consumer
function ChildComponent() {
  const { state, sendMessage } = useContext(AppContext);
  // Use sendMessage to communicate up
}
```

#### Using Custom Events

```javascript
// Event emitter pattern
class EventBus {
  constructor() {
    this.events = {};
  }

  on(eventName, callback) {
    if (!this.events[eventName]) {
      this.events[eventName] = [];
    }
    this.events[eventName].push(callback);
  }

  emit(eventName, data) {
    if (this.events[eventName]) {
      this.events[eventName].forEach((callback) => callback(data));
    }
  }

  off(eventName, callback) {
    if (this.events[eventName]) {
      this.events[eventName] = this.events[eventName].filter(
        (cb) => cb !== callback
      );
    }
  }
}

const eventBus = new EventBus();
export default eventBus;
```

### Sample Project Requirements

**Project: React Multi-Component Communication Hub**

Create a React application with:

1. **Main App Component**: Manages global state and event bus
2. **Message Sender Component**: Text input to send messages
3. **Message Display Component**: Shows all received messages
4. **Notification Component**: Shows toast notifications
5. **Control Panel**: Buttons to trigger different communication patterns

**Features to Implement:**

- Context API for shared state
- Custom event bus for decoupled components
- Callback props for direct parent-child communication
- useRef for imperative actions (e.g., clear display)
- Multiple message types (info, warning, error)
- Message filtering and search
- Performance optimization (useMemo, useCallback)

**Component Structure:**

```
App (Context Provider + Event Bus)
├── ControlPanel
├── MessageSender
├── MessageDisplay
│   ├── MessageList
│   └── MessageFilter
└── NotificationToast
```

---

## 3. Main Process + Web Workers

### Overview

Web Workers run JavaScript in background threads, enabling parallel processing without blocking the UI thread. Communication uses `postMessage()` and `onmessage`.

### Key Concepts

- **Dedicated Workers**: One-to-one relationship with creator
- **Thread Isolation**: Workers don't have access to DOM
- **Message Passing**: Data is copied, not shared (structured clone)
- **Transferable Objects**: Efficient for large data (ArrayBuffers)
- **Termination**: Workers can be terminated from main thread

### Implementation Requirements

#### Main Thread

```javascript
// Create worker
const worker = new Worker("worker.js");

// Send message to worker
worker.postMessage({
  type: "CALCULATE",
  data: [1, 2, 3, 4, 5],
});

// Receive messages from worker
worker.onmessage = (event) => {
  console.log("Result from worker:", event.data);
};

// Handle errors
worker.onerror = (error) => {
  console.error("Worker error:", error);
};

// Terminate worker when done
// worker.terminate();
```

#### Worker Thread (worker.js)

```javascript
// Listen for messages from main thread
self.onmessage = (event) => {
  const { type, data } = event.data;

  switch (type) {
    case "CALCULATE":
      const result = heavyCalculation(data);
      // Send result back to main thread
      self.postMessage({
        type: "RESULT",
        result: result,
      });
      break;

    case "TERMINATE":
      self.close(); // Worker terminates itself
      break;
  }
};

function heavyCalculation(data) {
  // Expensive operation
  return data.reduce((a, b) => a + b, 0);
}
```

### Sample Project Requirements

**Project: Web Worker Task Manager**

Create an application with:

1. **Main Thread (HTML + JS)**:

   - UI with buttons to trigger different tasks
   - Progress display for long-running tasks
   - Result display area
   - Worker status indicator

2. **Web Workers**:
   - **Math Worker**: Performs heavy calculations (prime numbers, fibonacci)
   - **Image Worker**: Processes image data (grayscale, blur)
   - **Data Worker**: Sorts and filters large datasets

**Features to Implement:**

- Create and manage multiple workers
- Send different task types to workers
- Progress reporting from workers to main thread
- Cancel running tasks
- Transferable objects for large data
- Error handling and worker restart
- Performance comparison (with/without workers)
- Worker pool management (reuse workers)

**Tasks to Demonstrate:**

1. Calculate first N prime numbers
2. Generate Fibonacci sequence
3. Sort array of 100,000 random numbers
4. Process image data (convert to grayscale)
5. Parse and analyze large JSON dataset

---

## 4. React App + Web Workers

### Overview

Integrating Web Workers with React requires careful lifecycle management and state synchronization. Workers should be created/terminated properly to avoid memory leaks.

### Key Concepts

- **useEffect**: Create worker on mount, cleanup on unmount
- **useState**: Store worker reference and results
- **Custom Hooks**: Encapsulate worker logic
- **Error Boundaries**: Catch worker errors
- **Loading States**: Show progress during worker operations

### Implementation Requirements

#### Custom Hook for Web Worker

```javascript
import { useEffect, useRef, useState } from "react";

function useWebWorker(workerUrl) {
  const workerRef = useRef(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Create worker
    workerRef.current = new Worker(workerUrl);

    // Handle messages
    workerRef.current.onmessage = (event) => {
      setResult(event.data);
      setLoading(false);
    };

    // Handle errors
    workerRef.current.onerror = (err) => {
      setError(err);
      setLoading(false);
    };

    // Cleanup
    return () => {
      workerRef.current?.terminate();
    };
  }, [workerUrl]);

  const postMessage = (message) => {
    setLoading(true);
    setError(null);
    workerRef.current?.postMessage(message);
  };

  return { result, error, loading, postMessage };
}
```

#### React Component

```javascript
function WorkerComponent() {
  const { result, error, loading, postMessage } = useWebWorker("/worker.js");

  const handleCalculate = () => {
    postMessage({
      type: "CALCULATE",
      data: { n: 10000 },
    });
  };

  return (
    <div>
      <button onClick={handleCalculate} disabled={loading}>
        Calculate
      </button>
      {loading && <div>Processing...</div>}
      {error && <div>Error: {error.message}</div>}
      {result && <div>Result: {JSON.stringify(result)}</div>}
    </div>
  );
}
```

### Sample Project Requirements

**Project: React + Web Workers Dashboard**

Create a React application with:

1. **Main App Component**:

   - Multiple worker tasks that can run in parallel
   - Dashboard showing all active workers
   - Global progress indicator

2. **Worker Management**:

   - `useWebWorker` custom hook
   - `useWorkerPool` hook for managing multiple workers
   - Worker status tracking

3. **Task Components**:
   - **PrimeCalculator**: Find prime numbers
   - **ImageProcessor**: Apply filters to uploaded images
   - **DataAnalyzer**: Process CSV/JSON data
   - **PasswordHasher**: Hash passwords (simulated crypto)

**Features to Implement:**

- Multiple simultaneous worker tasks
- Progress bars for each task
- Cancel individual tasks
- Queue system for tasks
- Results visualization (charts for data, preview for images)
- Performance metrics (time taken, memory used)
- Error handling with retry logic
- Worker pool with max concurrent workers limit
- Drag-and-drop file upload for image/data processing

**React Architecture:**

```
App
├── WorkerDashboard
│   ├── WorkerCard (for each active worker)
│   └── GlobalProgress
├── TaskPanel
│   ├── PrimeCalculator
│   ├── ImageProcessor
│   ├── DataAnalyzer
│   └── PasswordHasher
└── ResultsViewer
    ├── ResultList
    └── ResultDetail
```

**Custom Hooks to Create:**

- `useWebWorker(workerUrl)` - Single worker management
- `useWorkerPool(workerUrl, maxWorkers)` - Worker pool
- `useWorkerTask(worker, taskType)` - Task-specific logic

---

## 5. Service Worker API

### Overview

Service Workers are specialized workers that act as proxy servers between web applications and the network. They enable offline functionality, background sync, and push notifications.

### Key Concepts

- **Lifecycle**: Install → Waiting → Active
- **Scope**: Controls which pages the service worker affects
- **Cache API**: Store and retrieve network responses
- **Fetch Interception**: Intercept and modify network requests
- **Background Operations**: Push notifications, background sync
- **HTTPS Required**: (except localhost for development)

### Implementation Requirements

#### Registration (Main Page)

```javascript
// Register service worker
if ("serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("/service-worker.js")
    .then((registration) => {
      console.log("SW registered:", registration);

      // Check for updates
      registration.addEventListener("updatefound", () => {
        const newWorker = registration.installing;
        newWorker.addEventListener("statechange", () => {
          if (
            newWorker.state === "installed" &&
            navigator.serviceWorker.controller
          ) {
            // New version available
            console.log("New version available!");
          }
        });
      });
    })
    .catch((error) => {
      console.error("SW registration failed:", error);
    });

  // Listen for messages from service worker
  navigator.serviceWorker.addEventListener("message", (event) => {
    console.log("Message from SW:", event.data);
  });
}
```

#### Service Worker (service-worker.js)

```javascript
const CACHE_NAME = "my-cache-v1";
const urlsToCache = ["/", "/styles.css", "/script.js", "/offline.html"];

// Install event - cache resources
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(urlsToCache))
  );
  // Force activation
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch event - serve from cache or network
self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches
      .match(event.request)
      .then((response) => {
        // Cache hit - return response
        if (response) {
          return response;
        }

        // Clone request for fetch
        return fetch(event.request.clone()).then((response) => {
          // Check if valid response
          if (
            !response ||
            response.status !== 200 ||
            response.type !== "basic"
          ) {
            return response;
          }

          // Clone response for cache
          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });

          return response;
        });
      })
      .catch(() => {
        // Return offline page if fetch fails
        return caches.match("/offline.html");
      })
  );
});

// Message event - communicate with main page
self.addEventListener("message", (event) => {
  if (event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }

  // Send message back to client
  event.source.postMessage({
    type: "PONG",
    message: "Service worker is active",
  });
});
```

### Sample Project Requirements

**Project: Progressive Web App with Service Worker**

Create a full PWA with:

1. **Main Application (React)**:

   - News feed or blog interface
   - Online/offline status indicator
   - Update notification when new version available
   - Manual cache refresh button

2. **Service Worker Features**:

   - **Cache Strategies**:
     - Cache First (for static assets)
     - Network First (for API calls)
     - Stale While Revalidate (for images)
   - **Offline Support**:
     - Custom offline page
     - Offline data storage
     - Queue failed requests for retry
   - **Background Sync**:
     - Sync data when connection returns
   - **Push Notifications** (optional):
     - Subscribe to notifications
     - Handle notification clicks

3. **Communication Features**:
   - Bi-directional messaging between app and service worker
   - Update flow with user confirmation
   - Cache statistics and management

**Features to Implement:**

1. **Installation & Updates**:

   - Install prompt for PWA
   - Update notification banner
   - Force update mechanism
   - Version display

2. **Caching**:

   - Multiple caching strategies
   - Runtime caching
   - Cache size limits
   - Clear cache option
   - Cache usage statistics

3. **Offline Functionality**:

   - Detect online/offline status
   - Queue actions while offline
   - Sync when back online
   - Offline page with cached content list

4. **Communication**:

   - Send messages to service worker
   - Receive cache updates
   - Broadcast updates to all tabs
   - Skip waiting mechanism

5. **Analytics**:
   - Track cache hits/misses
   - Monitor network requests
   - Display performance metrics

**File Structure:**

```
/public
  ├── index.html
  ├── service-worker.js
  ├── offline.html
  └── manifest.json
/src
  ├── App.jsx (Main React app)
  ├── hooks
  │   ├── useServiceWorker.js
  │   └── useOnlineStatus.js
  ├── components
  │   ├── UpdateNotification.jsx
  │   ├── OfflineIndicator.jsx
  │   ├── CacheManager.jsx
  │   └── ContentFeed.jsx
  └── utils
      └── sw-messaging.js
```

**Caching Strategies to Implement:**

1. **Cache First**: Static assets (CSS, JS, images)

```javascript
// Check cache first, fallback to network
```

2. **Network First**: API calls

```javascript
// Try network first, fallback to cache if offline
```

3. **Stale While Revalidate**: User images/avatars

```javascript
// Return cached, update in background
```

4. **Network Only**: Critical data

```javascript
// Always fetch from network
```

5. **Cache Only**: Offline page

```javascript
// Only serve from cache
```

---

## Testing Checklist

For each implementation, verify:

### Window postMessage

- [ ] Messages sent successfully between windows
- [ ] Origin verification works correctly
- [ ] Different message types handled
- [ ] Error cases handled (wrong origin, etc.)

### React Communication

- [ ] Props and callbacks work
- [ ] Context updates propagate
- [ ] Event bus handles multiple listeners
- [ ] No memory leaks on unmount

### Web Workers

- [ ] Workers created and terminated properly
- [ ] Heavy calculations don't block UI
- [ ] Progress updates received
- [ ] Error handling works
- [ ] Transferable objects used for large data

### React + Workers

- [ ] Workers cleaned up on component unmount
- [ ] Multiple workers can run simultaneously
- [ ] Loading states display correctly
- [ ] Results update UI properly
- [ ] Error boundaries catch worker errors

### Service Workers

- [ ] Registration successful
- [ ] Caching strategies work correctly
- [ ] Offline functionality works
- [ ] Updates detected and applied
- [ ] Messages sent between app and SW
- [ ] Cache management works

---

## Performance Considerations

1. **postMessage**: Structured cloning has overhead - avoid sending huge objects
2. **Web Workers**: Startup overhead - reuse workers when possible
3. **Service Workers**: Cache size limits - implement cache eviction
4. **React**: Minimize re-renders - use memo and callbacks wisely

---

## Security Best Practices

1. **Always verify `event.origin`** in postMessage handlers
2. **Use specific origins** instead of `*` when posting messages
3. **Validate data** received from workers and other windows
4. **HTTPS required** for service workers in production
5. **Content Security Policy** for iframe sources

---

## Additional Resources

- MDN Web Docs: postMessage, Web Workers, Service Workers
- React Documentation: Hooks, Context API
- Web.dev: PWA guides
- Can I Use: Browser compatibility

---

## Implementation Notes for Claude

When implementing these examples:

1. **Create separate HTML files** for iframe examples
2. **Use inline workers** or separate .js files as appropriate
3. **Include comprehensive error handling**
4. **Add visual feedback** for all async operations
5. **Use modern JavaScript** (ES6+, async/await)
6. **Style for clarity** - make communication visible
7. **Add comments** explaining key concepts
8. **Include console logging** for debugging
9. **Test in modern browsers** (Chrome, Firefox, Safari)
10. **Provide clear UI** to trigger all features

Each project should be self-contained and runnable with minimal setup.
