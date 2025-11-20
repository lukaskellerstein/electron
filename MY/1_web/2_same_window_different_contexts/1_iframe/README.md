# iframe Communication Example

This example demonstrates the **PRIMARY use case** for `window.postMessage()`: communication between a parent window and an embedded iframe.

## Overview

Unlike the same-window examples (`1_simple`, `2_react`) where postMessage is overkill, **this is what postMessage was designed for** - secure cross-context communication between parent and child frames.

## Key Concepts

### Parent ↔ iframe Communication

1. **Parent → iframe**:
   ```javascript
   iframe.contentWindow.postMessage(data, targetOrigin);
   ```

2. **iframe → Parent**:
   ```javascript
   window.parent.postMessage(data, targetOrigin);
   ```

3. **Listening for messages**:
   ```javascript
   window.addEventListener('message', (event) => {
     // SECURITY: Always verify origin!
     if (event.origin !== 'https://trusted-domain.com') return;

     console.log('Received:', event.data);
   });
   ```

## Security Considerations

### ⚠️ Always Verify Origin

**In this example (same-origin):**
- Both parent and iframe are served from the same origin (localhost)
- Still demonstrates origin verification for educational purposes
- Using `'*'` as targetOrigin is acceptable for same-origin

**In production (cross-origin):**
```javascript
// Parent sending to iframe
iframe.contentWindow.postMessage(data, 'https://trusted-iframe-domain.com');

// iframe sending to parent
window.parent.postMessage(data, 'https://trusted-parent-domain.com');

// Receiving messages
window.addEventListener('message', (event) => {
  // CRITICAL: Verify origin
  if (event.origin !== 'https://expected-domain.com') {
    console.warn('Untrusted origin:', event.origin);
    return; // Reject the message
  }

  // Process message
  handleMessage(event.data);
});
```

### Why Origin Verification Matters

1. **Without verification**: Any website can send messages to your page
2. **With verification**: Only trusted domains can communicate
3. **XSS Protection**: Prevents malicious scripts from injecting data
4. **Data Integrity**: Ensures data comes from expected source

## Project Structure

```
3_iframe/
├── parent.html     # Main page that embeds the iframe
├── iframe.html     # Embedded iframe page
└── README.md       # This file
```

## Running the Example

### Option 1: Local Server (Recommended)

```bash
# Using Python 3
python3 -m http.server 8000

# Using Node.js (http-server)
npx http-server -p 8000
```

Then open: `http://localhost:8000/parent.html`

### Option 2: Direct File

Open `parent.html` directly in a browser (may have limitations with some browsers).

## Features Demonstrated

### Parent Window

1. **Send to iframe**:
   - Custom messages
   - Greeting messages
   - Data objects (complex nested objects)
   - Request info from iframe

2. **Receive from iframe**:
   - Display all messages from iframe
   - Show origin of each message
   - Track message counts

3. **Visual Features**:
   - Two-column layout
   - Live message display
   - Connection statistics
   - Clear origin information

### iframe Window

1. **Send to Parent**:
   - Custom messages
   - Response messages
   - System information

2. **Receive from Parent**:
   - Display all messages from parent
   - Auto-respond to certain message types
   - Verify parent origin

3. **Visual Features**:
   - Compact layout for embedded context
   - Color-coded for distinction from parent
   - Message history

## Message Flow

```
┌─────────────────┐                    ┌──────────────┐
│  Parent Window  │                    │    iframe    │
│  (parent.html)  │                    │ (iframe.html)│
└─────────────────┘                    └──────────────┘
        │                                      │
        │  1. iframe loads                     │
        │◄─────────────────────────────────────│
        │                                      │
        │  2. Send greeting                    │
        ├─────────────────────────────────────►│
        │  { type: 'GREETING', content: '...' }│
        │                                      │
        │  3. iframe sends READY               │
        │◄─────────────────────────────────────│
        │  { type: 'READY', content: '...' }   │
        │                                      │
        │  4. User sends message               │
        ├─────────────────────────────────────►│
        │                                      │
        │  5. iframe responds                  │
        │◄─────────────────────────────────────│
        │                                      │
```

## Message Types

### From Parent to iframe

1. **GREETING**: Welcome message
2. **MESSAGE**: User-typed custom message
3. **DATA**: Complex data object
4. **REQUEST_INFO**: Ask iframe for information

### From iframe to Parent

1. **READY**: iframe has loaded
2. **MESSAGE**: User-typed custom message
3. **RESPONSE**: Acknowledgment message
4. **INFO**: System information about iframe

## Use Cases

### Real-World Applications

1. **Third-Party Widgets**:
   - Chat widgets
   - Payment forms
   - Social media embeds
   - Analytics dashboards

2. **Sandboxed Content**:
   - User-generated content
   - Untrusted HTML/scripts
   - Preview panes

3. **Cross-Domain Integration**:
   - Single Sign-On (SSO)
   - Embedded applications
   - Microservices UI

4. **Content Isolation**:
   - Separate security contexts
   - Different origins
   - Resource isolation

## Comparison with Same-Window Examples

| Feature | Same Window (1_simple) | iframe Communication |
|---------|----------------------|---------------------|
| **Use Case** | Learning/demo only | Production-ready pattern |
| **Security** | Not needed (same context) | **Critical** (different contexts) |
| **Origin Verification** | N/A | **Required** |
| **Target Origin** | N/A or `'*'` | Specific domain |
| **Performance** | Immediate | Minimal overhead |
| **Complexity** | Low | Medium |
| **Real Use** | Avoid in production | Primary use case |

## Best Practices

### 1. Always Specify Target Origin

```javascript
// ❌ Bad (only OK for same-origin testing)
iframe.contentWindow.postMessage(data, '*');

// ✅ Good (production)
iframe.contentWindow.postMessage(data, 'https://trusted-domain.com');
```

### 2. Always Verify Event Origin

```javascript
window.addEventListener('message', (event) => {
  // ✅ Always verify first
  if (event.origin !== 'https://expected-origin.com') {
    return;
  }

  // Then process
  processMessage(event.data);
});
```

### 3. Validate Message Structure

```javascript
window.addEventListener('message', (event) => {
  if (event.origin !== trustedOrigin) return;

  // ✅ Validate structure
  if (!event.data || typeof event.data !== 'object') {
    console.error('Invalid message format');
    return;
  }

  if (!event.data.type || !event.data.content) {
    console.error('Missing required fields');
    return;
  }

  // Process validated message
  handleMessage(event.data);
});
```

### 4. Verify Event Source

```javascript
// Parent verifying message is from its iframe
if (event.source === iframe.contentWindow) {
  // Process message from our iframe
}

// iframe verifying message is from parent
if (event.source === window.parent) {
  // Process message from parent
}
```

## Common Pitfalls

### 1. Forgetting Origin Verification

```javascript
// ❌ DANGEROUS - No origin check
window.addEventListener('message', (event) => {
  processUserData(event.data); // Any site can send this!
});

// ✅ Safe
window.addEventListener('message', (event) => {
  if (event.origin !== 'https://trusted.com') return;
  processUserData(event.data);
});
```

### 2. Using `'*'` in Production

```javascript
// ❌ DANGEROUS - Any iframe can receive
iframe.contentWindow.postMessage(sensitiveData, '*');

// ✅ Safe
iframe.contentWindow.postMessage(sensitiveData, 'https://trusted.com');
```

### 3. Not Checking Event Source

```javascript
// ❌ Could be from any iframe/window
window.addEventListener('message', (event) => {
  processMessage(event.data);
});

// ✅ Verify it's from expected source
window.addEventListener('message', (event) => {
  if (event.source !== expectedWindow) return;
  processMessage(event.data);
});
```

## Browser Compatibility

Works in all modern browsers:
- Chrome/Edge
- Firefox
- Safari
- Opera

## Learning Outcomes

After exploring this example, you should understand:

1. ✅ Why postMessage is essential for iframe communication
2. ✅ How to send messages from parent to iframe
3. ✅ How to send messages from iframe to parent
4. ✅ The critical importance of origin verification
5. ✅ How to specify and verify target origins
6. ✅ The difference between same-origin and cross-origin scenarios
7. ✅ Common security pitfalls and how to avoid them
8. ✅ Real-world use cases for iframe communication

## Next Steps

1. Try modifying the message structure
2. Add more message types
3. Implement request-response patterns
4. Add message queuing
5. Experiment with cross-origin scenarios (requires separate domains)
6. Add error handling and retry logic

## Related Examples

- `1_simple`: Basic same-window events (learning only)
- `2_react`: React same-window events (learning only)
- `4_web_workers`: Worker communication (similar patterns)
- `7_popup`: Popup window communication (similar to iframe)
