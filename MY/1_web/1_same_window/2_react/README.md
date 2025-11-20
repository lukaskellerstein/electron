# React PostMessage Example

This is a React implementation of the simple postMessage example from `1_simple`. It demonstrates the same window messaging behavior using React hooks.

## Overview

This React app replicates the behavior of the vanilla JavaScript example (`1_simple`) where:
1. An external script (`index.js`) sets up message listeners and sends messages
2. An inline script in `index.html` does the same

In this React version:
- **First `useEffect`** mimics the external `index.js` (loaded first)
- **Second `useEffect`** mimics the inline script in `index.html` (loaded second)

Both hooks:
- Set up `window.addEventListener("message")` listeners for standard window messages
- Set up `window.addEventListener("my-message")` listeners for MessageEvent custom events
- Set up `window.addEventListener("my-custom-message")` listeners for CustomEvent custom events
- Send messages via `window.postMessage()` (overkill for same-window communication)
- Dispatch MessageEvent via `window.dispatchEvent(new MessageEvent("my-message", {data: ...}))`
- Dispatch CustomEvent via `window.dispatchEvent(new CustomEvent("my-custom-message", {detail: ...}))`
- Log to the console exactly like the original example

## Key Implementation Details

### Two-Phase Loading Simulation

The original example has two distinct phases:
1. External script loads first (`index.js`)
2. Inline script loads second (in `<body>`)

React doesn't have this exact loading pattern, but we simulate it using two separate `useEffect` hooks:

```javascript
// Phase 1: Mimics index.js
useEffect(() => {
  const handleMessage = (ev) => {
    console.log("New message (subscribed from React useEffect - similar to index.js)");
    console.log(ev);
    // Add to state for display
  };

  const handleMyMessage = (ev) => {
    console.log("New my-message (subscribed from React useEffect - similar to index.js)");
    console.log(ev);
    // Add to state for display (uses ev.data)
  };

  const handleMyCustomMessage = (ev) => {
    console.log("New my-custom-message (subscribed from React useEffect - similar to index.js)");
    console.log(ev);
    // Add to state for display (uses ev.detail for CustomEvent)
  };

  window.addEventListener("message", handleMessage);
  window.addEventListener("my-message", handleMyMessage);
  window.addEventListener("my-custom-message", handleMyCustomMessage);

  // Overkill for communication WITHIN the same window
  window.postMessage("Hello 1 (send from React useEffect - similar to index.js)");
  window.postMessage("Hello 2 (send from React useEffect - similar to index.js)");

  // Custom message (MessageEvent)
  window.dispatchEvent(new MessageEvent("my-message", { data: "Holla 1 (my-message send from React useEffect)" }));

  // Custom event (CustomEvent)
  window.dispatchEvent(new CustomEvent("my-custom-message", { detail: "Holla 2 (my-custom-message send from React useEffect)" }));

  return () => {
    window.removeEventListener("message", handleMessage);
    window.removeEventListener("my-message", handleMyMessage);
    window.removeEventListener("my-custom-message", handleMyCustomMessage);
  };
}, []);

// Phase 2: Mimics inline script
useEffect(() => {
  const handleMessageInline = (ev) => {
    console.log("New message (subscribed from React component body - similar to index.html)");
    console.log(ev);
    // Add to state for display
  };

  const handleMyMessageInline = (ev) => {
    console.log("New my-message (subscribed from React component body - similar to index.html)");
    console.log(ev);
    // Add to state for display (uses ev.data)
  };

  const handleMyCustomMessageInline = (ev) => {
    console.log("New my-custom-message (subscribed from React component body - similar to index.html)");
    console.log(ev);
    // Add to state for display (uses ev.detail for CustomEvent)
  };

  window.addEventListener("message", handleMessageInline);
  window.addEventListener("my-message", handleMyMessageInline);
  window.addEventListener("my-custom-message", handleMyCustomMessageInline);

  // Overkill for communication WITHIN the same window
  window.postMessage("Hello 1 (message send from React component body - similar to index.html)");
  window.postMessage("Hello 2 (message send from React component body - similar to index.html)");

  // Custom message (MessageEvent)
  window.dispatchEvent(new MessageEvent("my-message", { data: "Holla 1 (my-message send from React component body)" }));

  // Custom event (CustomEvent)
  window.dispatchEvent(new CustomEvent("my-custom-message", { detail: "Holla 2 (my-custom-message send from React component body)" }));

  return () => {
    window.removeEventListener("message", handleMessageInline);
    window.removeEventListener("my-message", handleMyMessageInline);
    window.removeEventListener("my-custom-message", handleMyCustomMessageInline);
  };
}, []);
```

### Enhanced Features

In addition to replicating the original behavior, this React version adds:
- **Visual message display**: See all messages in the UI (not just console)
- **Manual message sending**: Button to send custom messages
- **Message metadata**: Shows source, timestamp, origin for each message
- **Clear functionality**: Button to clear the message list
- **Responsive design**: Works on desktop and mobile

## Project Structure

```
2_react/
├── index.html          # HTML entry point
├── package.json        # Dependencies and scripts
├── vite.config.js      # Vite configuration
├── src/
│   ├── main.jsx        # React entry point
│   ├── App.jsx         # Main component with postMessage logic
│   └── App.css         # Styling
└── README.md          # This file
```

## Running the Project

### Install Dependencies

```bash
npm install
```

### Development Server

```bash
npm run dev
```

The app will run on `http://localhost:3000` (configured in `vite.config.js`)

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Expected Console Output

When you open the app and check the browser console (F12), you should see output similar to:

```
React component mounted - messages sent from useEffect
Messages sent from component body
New message (subscribed from React useEffect - similar to index.js)
MessageEvent { ... }
New message (subscribed from React component body - similar to index.html)
MessageEvent { ... }
[... more message events ...]
```

This matches the behavior of the original `1_simple` example.

## Comparing with 1_simple

### Original (1_simple)

**index.js** (external script):
```javascript
window.addEventListener("message", (ev) => {
    console.log("New message (subscribed from index.js)")
    console.log(ev)
})

window.addEventListener("my-message", (ev) => {
    console.log("New my-message (subscribed from index.js)")
    console.log(ev)
})

window.addEventListener("my-custom-message", (ev) => {
    console.log("New my-custom-message (subscribed from index.js)")
    console.log(ev)
})

// Overkill for communication WITHIN the same window
window.postMessage("Hello 1 (send from index.js)")
window.postMessage("Hello 2 (send from index.js)")

// Custom message (MessageEvent with 'data' property)
window.dispatchEvent(new MessageEvent("my-message", { data: "Holla 1 (my-message send from index.js)" }))

// Custom event (CustomEvent with 'detail' property)
window.dispatchEvent(new CustomEvent("my-custom-message", { detail: "Holla 2 (my-custom-message send from index.js)" }))
```

**index.html** (inline script):
```javascript
window.addEventListener("message", (ev) => {
    console.log("New message (subscribed from index.html)")
    console.log(ev)
})

window.addEventListener("my-message", (ev) => {
    console.log("New my-message (subscribed from index.html)")
    console.log(ev)
})

window.addEventListener("my-custom-message", (ev) => {
    console.log("New my-custom-message (subscribed from index.html)")
    console.log(ev)
})

// Overkill for communication WITHIN the same window
window.postMessage("Hello 1 (message send from index.html)")
window.postMessage("Hello 2 (message send from index.html)")

// Custom message (MessageEvent with 'data' property)
window.dispatchEvent(new MessageEvent("my-message", { data: "Holla 1 (my-message send from index.html)" }))

// Custom event (CustomEvent with 'detail' property)
window.dispatchEvent(new CustomEvent("my-custom-message", { detail: "Holla 2 (my-custom-message send from index.html)" }))
```

### React Version (2_react)

Uses two `useEffect` hooks to achieve the same result, with the added benefit of:
- Component lifecycle management
- Automatic cleanup of event listeners
- State management for UI display
- Modern React patterns (hooks)

## Learning Points

1. **Window postMessage API**: Cross-window/cross-frame communication (overkill for same-window)
2. **MessageEvent vs CustomEvent**:
   - `MessageEvent` uses `data` property - typically for window.postMessage
   - `CustomEvent` uses `detail` property - more flexible for custom scenarios
3. **Custom Events**: Using `window.dispatchEvent()` for decoupled communication
4. **Multiple Event Listeners**: Handling different event types on the same element
5. **React Hooks**: Using `useEffect` for side effects
6. **Event Listeners in React**: Proper setup and cleanup
7. **Component Lifecycle**: Understanding when effects run
8. **State Management**: Using `useState` to display messages
9. **Empty Dependency Arrays**: Effects that run once on mount

## Technologies Used

- **React 18.2.0**: UI framework
- **Vite 5.0.12**: Build tool and dev server
- **Vanilla CSS**: Styling with gradients and animations

## Browser Compatibility

Works in all modern browsers that support:
- ES6+ JavaScript
- React 18
- Window postMessage API

## Notes

- The app uses `React.StrictMode`, which may cause effects to run twice in development (this is intentional for detecting side effects)
- **window.postMessage()** listeners receive ALL messages sent via `window.postMessage()` to the same window
- **MessageEvent** listeners (`my-message`) only receive MessageEvent events dispatched with that specific event type
- **CustomEvent** listeners (`my-custom-message`) only receive CustomEvent events dispatched with that specific event type
- **Key Difference**:
  - `MessageEvent` uses `event.data` to access the payload
  - `CustomEvent` uses `event.detail` to access the payload
- **Use Case**: window.postMessage is overkill for same-window communication. Custom events (MessageEvent or CustomEvent) are better for decoupled component communication within the same window
- This is a demonstration of different event APIs, not a practical use case (typically used for iframe/cross-window communication or decoupled component communication)
