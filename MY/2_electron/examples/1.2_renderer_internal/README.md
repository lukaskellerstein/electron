# Example 1.2: Renderer Internal Communication

This example demonstrates using Node.js EventEmitter for component communication within a single Electron renderer process.

## What This Example Shows

- Using Node.js `EventEmitter` for pub/sub pattern within a renderer
- Exposing EventEmitter safely via `contextBridge`
- Component communication without direct coupling
- Event logging and statistics
- Listener management (add, remove, count)

## Key Concepts

### EventEmitter vs CustomEvent

**EventEmitter** (Node.js):
- More powerful than web CustomEvent
- Can pass complex objects and functions (not serialized)
- Better performance for internal communication
- Rich API: `on`, `once`, `off`, `listenerCount`, etc.

**CustomEvent** (Web API):
- Works in any renderer (browser or Electron)
- Limited to serializable data
- Uses DOM event system

### Architecture

```
Renderer Process
  ├── Component A (User Profile)
  │   └── Emits: profile-updated
  ├── Component B (Todo Manager)
  │   └── Emits: todo-added
  └── Component C (Settings)
      └── Emits: theme-changed, language-changed, settings-broadcast

All components listen to all events via shared EventEmitter
```

## Security

- `contextIsolation: true` - Renderer cannot access Node.js directly
- `nodeIntegration: false` - No require() in renderer
- `contextBridge` - Safe exposure of EventEmitter API
- EventEmitter runs in preload context, not renderer

## Running

```bash
npm run start:1.2
```

## Usage

1. **Update Profile**: Enter username/email and click "Update Profile"
   - Emits `profile-updated` event
   - Other components can react to profile changes

2. **Add Todo**: Enter todo text, select priority, click "Add Todo"
   - Emits `todo-added` event
   - Other components can react to new todos

3. **Change Settings**: Select theme or language
   - Emits `theme-changed` or `language-changed` events
   - Components can apply settings

4. **Broadcast Settings**: Click "Broadcast Settings"
   - Emits `settings-broadcast` event with all settings
   - All components receive full settings snapshot

## Code Structure

- `main.js` - Main process, creates window with security settings
- `preload.js` - Creates EventEmitter, exposes via contextBridge
- `index.html` - UI with three components
- `renderer.js` - Event handlers and component logic

## Learning Points

1. **EventEmitter is more powerful than CustomEvent** for internal communication
2. **contextBridge** allows safe exposure of Node.js APIs to renderer
3. **Decoupled components** - Components don't need to know about each other
4. **Listener management** - Track and manage event listeners
5. **Event statistics** - Monitor event flow for debugging

## Comparison with Web Tutorial

In the web tutorial (examples 1_simple and 2_react), we used:
- `postMessage`
- `CustomEvent`
- `MessageEvent`

In Electron with Node.js integration, we can use:
- `EventEmitter` (more powerful)
- All web APIs still work too

## Next Steps

See Example 2.1 for communication between different renderer processes (multiple windows).
