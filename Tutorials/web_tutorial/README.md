# Web API Communication Tutorial

A comprehensive tutorial demonstrating various Web API communication patterns for modern web applications.

## 📋 Table of Contents

0. [Communication Basics](#0-communication-basics) ⭐ **Start Here**
1. [Window postMessage API](#1-window-postmessage-api)
2. [React Communication Hub](#2-react-communication-hub)
3. [Web Workers Manager](#3-web-workers-manager)
4. [React + Web Workers Dashboard](#4-react--web-workers-dashboard)
5. [Progressive Web App (PWA)](#5-progressive-web-app)

## 🚀 Quick Start

### Installation

```bash
npm install
```

### Running Examples

**Static HTML Examples (No build required):**
- Example 0 (Basics): Open `0-basics/index.html` in your browser ⭐ **Start here!**
  - Tutorial 1: Events, Callbacks & Promises
  - Tutorial 2: Global Objects Communication
- Example 1 (postMessage): Open `1-postmessage-parent.html` in your browser
- Example 3 (Web Workers): Open `3-web-workers.html` in your browser

**React Applications (Requires npm):**
- Example 2 (React Communication): `npm run dev:react` → http://localhost:3001
- Example 4 (React + Workers): `npm run dev:react-workers` → http://localhost:3002
- Example 5 (PWA): `npm run dev:pwa` → http://localhost:3003

### View All Examples

Open `index.html` in your browser to see all examples and their descriptions.

## 📚 Examples Overview

### 0. Communication Basics

**Folder:** `0-basics/` (2 comprehensive tutorials)

⭐ **START HERE!** Learn the fundamental concepts before diving into advanced patterns.

#### Tutorial 1: Events, Callbacks & Promises
**File:** `0-basics/1-events-callbacks-promises.html`

**Features:**
- Event Listeners (click, input, keyboard)
- Callback Functions and "callback hell"
- Promises and Promise chaining
- Async/Await syntax
- Custom Events and event dispatching
- DOM Communication (parent-child, siblings)
- 13 interactive demos with live output

**Key Concepts:**
- `addEventListener()` and event handling
- Functions as first-class citizens
- `Promise`, `.then()`, `.catch()`
- `async`/`await` keywords
- `CustomEvent` and `dispatchEvent()`
- Event bubbling and capturing

#### Tutorial 2: Global Objects Communication
**File:** `0-basics/2-global-objects-communication.html`

**Features:**
- Window object (properties, methods, events, timers)
- Document object and DOM manipulation
- Navigator (browser info, geolocation, online/offline)
- Location & History APIs (URL manipulation, state management)
- Storage APIs (localStorage, sessionStorage, events)
- Console methods (logging, timing, tables)
- Interactive demos showing all global object capabilities

**Key Concepts:**
- `window` - Global browser object
- `document` - DOM interface
- `navigator` - Browser/system information
- `location` - URL management
- `history` - Navigation history
- `localStorage` / `sessionStorage` - Client-side storage
- `console` - Debugging tools

**How to Run:**
1. Open `0-basics/index.html` for tutorial overview
2. Or go directly to individual tutorials
3. Interact with each demo section
4. Watch the live output displays
5. Check browser DevTools console for additional info

**Topics Covered:**

**Tutorial 1:**
1. **Event Listeners** - Click, input, keyboard events
2. **Callbacks** - Basic callbacks, nested callbacks, callback hell
3. **Promises** - Creation, chaining, Promise.all()
4. **Async/Await** - Sequential vs parallel execution, error handling
5. **Custom Events** - Creating and dispatching custom events
6. **DOM Communication** - Parent-child, event bubbling, siblings

**Tutorial 2:**
1. **Window Object** - Properties, methods, events, timers
2. **Document Object** - DOM manipulation, queries, events
3. **Navigator Object** - Browser info, geolocation, online detection
4. **Location & History** - URL parsing, hash modification, state management
5. **Storage APIs** - localStorage, sessionStorage, storage events
6. **Console Object** - Logging, timing, tables, groups

---

### 1. Window postMessage API

**File:** `1-postmessage-parent.html`, `1-postmessage-child.html`

Demonstrates secure cross-origin communication between a parent window and an iframe.

**Features:**
- Bi-directional messaging
- Origin verification for security
- Multiple message types (TEXT, GREETING, COMMAND, DATA)
- Message history with timestamps
- Color-coded messages
- Auto-reply functionality

**Key Concepts:**
- `window.postMessage()`
- `window.addEventListener('message')`
- Origin verification
- Structured clone algorithm

**How to Run:**
1. Open `1-postmessage-parent.html` in your browser
2. The iframe (`1-postmessage-child.html`) loads automatically
3. Send messages using the form controls
4. Watch messages appear in both windows

---

### 2. React Communication Hub

**Directory:** `2-react-communication/`

A React application demonstrating component communication patterns.

**Features:**
- Context API for global state management
- Custom Event Bus for decoupled communication
- Toast notifications
- Message filtering and search
- Multiple communication methods
- Real-time message statistics

**Key Concepts:**
- React Context API
- Custom event emitter
- useCallback and useMemo optimization
- Component composition

**How to Run:**
```bash
npm run dev:react
```
Visit: http://localhost:3001

**Architecture:**
```
App (Context Provider)
├── ControlPanel (triggers events)
├── MessageSender (sends messages)
├── MessageDisplay (displays messages)
└── NotificationToast (shows notifications)
```

---

### 3. Web Workers Manager

**File:** `3-web-workers.html`

A task manager using Web Workers for parallel processing.

**Features:**
- Prime number calculation
- Fibonacci sequence generation
- Array sorting (100k+ elements)
- Data analysis with statistics
- Progress tracking
- Multiple concurrent workers
- Performance metrics

**Key Concepts:**
- Creating workers from Blob URLs
- Inline workers
- `worker.postMessage()`
- Progress reporting
- Transferable objects

**How to Run:**
1. Open `3-web-workers.html` in your browser
2. Choose a task (Prime, Fibonacci, Sort, or Data Analysis)
3. Set parameters
4. Click the run button
5. Watch real-time progress

**Tasks Available:**
- **Prime Numbers**: Find first N prime numbers
- **Fibonacci**: Generate Fibonacci sequence
- **Sort Array**: Sort large arrays efficiently
- **Data Analysis**: Calculate mean, std dev, min/max

---

### 4. React + Web Workers Dashboard

**Directory:** `4-react-workers/`

React application with integrated Web Workers using custom hooks.

**Features:**
- `useWebWorker` custom hook
- Multiple concurrent tasks
- Worker lifecycle management
- Task queue system
- Real-time progress updates
- Task cancellation
- Performance tracking

**Key Concepts:**
- Custom React hooks for workers
- useEffect for worker lifecycle
- Worker cleanup on unmount
- State synchronization
- Error boundaries

**How to Run:**
```bash
npm run dev:react-workers
```
Visit: http://localhost:3002

**Architecture:**
```
App
├── TaskPanel (create tasks)
└── TaskList
    └── TaskCard (manages individual workers)
```

**Custom Hooks:**
- `useWebWorker(workerUrl)` - Manages single worker lifecycle

---

### 5. Progressive Web App (PWA)

**Directory:** `5-service-worker/`

A full PWA demonstrating Service Worker capabilities.

**Features:**
- Service Worker registration
- Cache-first strategy
- Offline support with custom offline page
- Update detection and notification
- Bi-directional SW communication
- Cache management
- Online/offline detection
- Version control

**Key Concepts:**
- Service Worker lifecycle (install, activate, fetch)
- Cache API
- Fetch interception
- Background sync
- Update strategies
- PWA manifest

**How to Run:**
```bash
npm run dev:pwa
```
Visit: http://localhost:3003

**Testing Offline Mode:**
1. Open DevTools → Application → Service Workers
2. Or DevTools → Network → Set to "Offline"
3. Refresh the page - should show offline page

**Service Worker Lifecycle:**
```
Install → Activate → Fetch Interception → Message Handling
```

**Caching Strategies:**
- **Cache First**: Static assets (HTML, CSS, JS)
- **Network First**: API calls
- **Stale While Revalidate**: Images

---

## 🛠️ Technical Details

### Technologies Used

- **Vanilla JavaScript**: Examples 1, 3
- **React 18**: Examples 2, 4, 5
- **Vite**: Build tool for React apps
- **Web Workers API**: Examples 3, 4
- **Service Workers API**: Example 5

### Browser Compatibility

All examples work in modern browsers that support:
- ES6+ JavaScript
- Web Workers API
- Service Workers API (for PWA)
- postMessage API

### Project Structure

```
web_tutorial/
├── index.html                      # Main landing page
├── 1-postmessage-parent.html       # Example 1 (parent)
├── 1-postmessage-child.html        # Example 1 (iframe)
├── 3-web-workers.html              # Example 3
├── 2-react-communication/          # Example 2
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── utils/
│   │   └── App.jsx
│   └── vite.config.js
├── 4-react-workers/                # Example 4
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── App.jsx
│   ├── public/
│   │   └── worker.js
│   └── vite.config.js
├── 5-service-worker/               # Example 5
│   ├── src/
│   │   └── App.jsx
│   ├── public/
│   │   ├── service-worker.js
│   │   ├── offline.html
│   │   └── manifest.json
│   └── vite.config.js
├── package.json
└── README.md
```

## 🔒 Security Considerations

### postMessage Security
- Always verify `event.origin`
- Use specific target origins (not `*`)
- Validate message data
- Sanitize content before displaying

### Web Workers
- Workers cannot access DOM
- No shared memory (structured clone)
- Terminate workers when done
- Validate worker messages

### Service Workers
- HTTPS required (except localhost)
- Same-origin policy
- Cache versioning
- Careful with sensitive data in cache

## 📊 Performance Tips

### Web Workers
- Reuse workers when possible
- Use transferable objects for large data
- Limit concurrent workers
- Monitor memory usage

### Service Workers
- Implement cache size limits
- Use appropriate caching strategies
- Clean up old caches
- Lazy-load non-critical resources

### React
- Use useCallback/useMemo for optimization
- Implement code splitting
- Minimize re-renders
- Clean up effects and listeners

## 🐛 Troubleshooting

### Service Worker Not Registering
- Check browser DevTools → Application → Service Workers
- Ensure HTTPS (or localhost)
- Clear browser cache
- Check for JavaScript errors

### Web Workers Not Working
- Check browser console for errors
- Verify worker file path
- Check CORS policy
- Ensure worker script is valid JavaScript

### React App Not Starting
- Run `npm install`
- Check Node.js version (v16+)
- Verify port is not in use
- Clear `node_modules` and reinstall

## 📖 Learning Resources

### MDN Documentation
- [postMessage API](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage)
- [Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API)
- [Service Workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [React Context](https://react.dev/learn/passing-data-deeply-with-context)

### Additional Topics
- Structured Clone Algorithm
- Transferable Objects
- Cache API
- Background Sync
- Push Notifications

## 🤝 Contributing

Feel free to extend these examples with:
- Shared Workers
- Broadcast Channel API
- WebRTC communication
- WebSocket integration
- IndexedDB with Service Workers

## 📝 License

This tutorial is for educational purposes.

## 🎯 Next Steps

1. **Explore Each Example**: Start with Example 1 and work your way through
2. **Modify the Code**: Change parameters and see what happens
3. **Combine Patterns**: Use multiple communication patterns together
4. **Build Something**: Apply these patterns to your own projects

---

**Happy Learning! 🚀**

For questions or issues, refer to the CLAUDE.md file for detailed requirements and specifications.
