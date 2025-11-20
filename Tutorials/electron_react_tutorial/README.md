# Electron + React Tutorial - Progressive Learning Guide

This tutorial guides you through learning Electron with React via practical examples, from basic setup to advanced AI agent integration.

## Project Structure

```
electron-react-tutorial/
├── example-1-basic/           # Simple Electron + React
├── example-2-ipc/             # Inter-Process Communication
├── example-3-webworkers/      # Web Workers integration
├── example-4-ai-webworker/    # AI Agents in Web Workers
├── example-5-ai-api/          # AI Agents in separate API process
├── CLAUDE.md                  # Detailed tutorial guide
└── README.md                  # This file
```

## Getting Started

Each example is a standalone project. To run any example:

### 1. Navigate to the example directory

```bash
cd example-1-basic
```

### 2. Install dependencies

```bash
npm install
```

### 3. Run the development server

```bash
npm run dev
```

This will start both Vite dev server and Electron application.

## Examples Overview

### Example 1: Basic Electron + React App
**Location:** `example-1-basic/`

A minimal Electron application with React frontend. Perfect starting point to understand the basic structure.

**Key Concepts:**
- Electron main process
- React renderer process
- Vite bundler configuration
- Basic window creation

**Run:**
```bash
cd example-1-basic
npm install
npm run dev
```

---

### Example 2: Inter-Process Communication (IPC)
**Location:** `example-2-ipc/`

Demonstrates communication between Electron's main process and React renderer process.

**Key Concepts:**
- Context Bridge for security
- IPC request-response pattern
- File system operations
- System information access

**Features:**
- Get system info (platform, architecture, versions)
- Read files from disk
- Write files to disk
- Secure IPC channel validation

**Run:**
```bash
cd example-2-ipc
npm install
npm run dev
```

---

### Example 3: Web Workers
**Location:** `example-3-webworkers/`

Shows how to offload heavy computations to Web Workers without blocking the UI.

**Key Concepts:**
- Web Workers for parallel processing
- Non-blocking UI updates
- Message-based communication
- Custom React hooks for workers

**Features:**
- Fibonacci calculator (recursive)
- Prime number finder
- Long-running task simulation
- Real-time UI counter to prove non-blocking behavior

**Run:**
```bash
cd example-3-webworkers
npm install
npm run dev
```

---

### Example 4: AI Agents in Web Workers
**Location:** `example-4-ai-webworker/`

Complete AI chat application with Claude AI running in a Web Worker.

**Key Concepts:**
- AI agents in Web Workers
- Streaming responses
- Real-time chat interface
- API key management

**Features:**
- Claude AI chat interface
- Streaming text responses with typing indicator
- Configurable system prompts
- Message history management
- Clean, modern UI

**Requirements:**
- Anthropic API key (get from https://console.anthropic.com/)

**Run:**
```bash
cd example-4-ai-webworker
npm install
npm run dev
```

---

### Example 5: AI Agents in Separate API Process
**Location:** `example-5-ai-api/`

Alternative AI implementation using a separate Express API server instead of Web Workers.

**Key Concepts:**
- Separate Node.js process for AI
- Express REST API
- Server-Sent Events (SSE) for streaming
- Process management in Electron

**Features:**
- Local HTTP API server (port 3001)
- Same chat interface as Example 4
- Better resource isolation
- Scalable architecture
- Health check monitoring

**Advantages over Web Workers:**
- Full Node.js capabilities
- Better for production deployments
- Easier to add middleware/authentication
- Can be scaled independently

**Requirements:**
- Anthropic API key (get from https://console.anthropic.com/)

**Run:**
```bash
cd example-5-ai-api
npm install
npm run dev
```

---

## Prerequisites

### Required Software

- **Node.js**: v18 or higher
- **npm**: v9 or higher

### Optional (for AI examples)

- **Anthropic API Key**: Required for Examples 4 and 5
  - Get your key at: https://console.anthropic.com/

## Technology Stack

### Core Technologies

- **Electron**: ^28.1.0 - Desktop application framework
- **React**: ^18.2.0 - UI library
- **Vite**: ^5.0.8 - Fast build tool and dev server

### Development Tools

- **concurrently**: Run multiple npm scripts simultaneously
- **wait-on**: Wait for resources (Vite server) before starting Electron
- **cross-env**: Cross-platform environment variables
- **electron-builder**: Package and distribute Electron apps

### AI Integration (Examples 4 & 5)

- **@anthropic-ai/sdk**: Claude AI integration
- **express**: HTTP server (Example 5 only)
- **cors**: CORS middleware (Example 5 only)

## Building for Production

Each example can be built for production:

```bash
# Build React app
npm run build

# Build Electron distributable
npm run build:electron
```

This creates platform-specific installers in the `dist/` directory.

## Learning Path

We recommend following the examples in order:

1. **Example 1** - Understand basic Electron + React setup
2. **Example 2** - Learn IPC communication patterns
3. **Example 3** - Master Web Workers for heavy computations
4. **Example 4** - Build AI apps with Web Workers
5. **Example 5** - Understand API-based AI architecture

## Architecture Comparison

### Web Workers (Example 4) vs API Process (Example 5)

| Feature | Web Workers | API Process |
|---------|-------------|-------------|
| Execution Context | Browser context | Node.js process |
| Resource Isolation | Shared memory | Separate process |
| Node.js APIs | Limited | Full access |
| Scalability | Limited | High |
| Latency | Lower | Slightly higher |
| Best For | Client-side processing | Production apps |
| Complexity | Lower | Higher |

## Common Issues

### Port Already in Use (Example 5)

If port 3001 is already in use, modify `electron/ai-server.js`:

```javascript
const server = new AIServer(3002); // Change port
```

### Worker Not Loading

Ensure Vite is configured to serve static files from `public/` directory.

### API Key Issues

- Never commit API keys to version control
- Use environment variables for production
- API keys are stored only in memory during runtime

## Project Structure Details

### Typical Example Structure

```
example-X/
├── package.json           # Dependencies and scripts
├── vite.config.js        # Vite configuration
├── electron/
│   ├── main.js           # Electron main process
│   ├── preload.js        # Context bridge
│   └── ai-server.js      # API server (Example 5 only)
├── public/
│   ├── index.html        # HTML template
│   └── workers/          # Web Workers (Examples 3 & 4)
└── src/
    ├── index.jsx         # React entry point
    ├── App.jsx           # Main React component
    ├── App.css           # Styles
    ├── components/       # React components (AI examples)
    └── hooks/            # Custom React hooks
```

## Development Tips

### Hot Reload

Vite provides instant hot module replacement (HMR) for React components. The Electron window will automatically reload when you save changes.

### DevTools

In development mode, Chrome DevTools opens automatically. Use it to:
- Debug React components
- Inspect network requests
- Monitor performance
- View console logs

### Debugging Main Process

Add to `electron/main.js`:

```javascript
if (process.env.NODE_ENV === 'development') {
  require('electron-debug')();
}
```

## Resources

- [Electron Documentation](https://www.electronjs.org/docs/latest)
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)
- [Anthropic API Docs](https://docs.anthropic.com/)
- [Web Workers MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API)

## Security Best Practices

1. **Context Isolation**: Always enabled (see `electron/main.js`)
2. **Node Integration**: Always disabled in renderer
3. **Preload Scripts**: Use Context Bridge for IPC
4. **API Keys**: Never hardcode, use environment variables
5. **IPC Validation**: Whitelist allowed channels in preload

## License

MIT

## Contributing

This is a tutorial project. Feel free to use it as a starting point for your own Electron + React applications.

## Next Steps

After completing all examples, consider:

1. **Add Database**: Integrate SQLite for persistent storage
2. **File System UI**: Build file browser with IPC
3. **Multi-Window**: Create multiple Electron windows
4. **Native Menus**: Add application menus
5. **Auto-Updates**: Implement update mechanism
6. **Testing**: Add unit and integration tests
7. **CI/CD**: Set up automated builds

## Support

For detailed explanations of each example, see `CLAUDE.md`.

For Electron issues, visit: https://github.com/electron/electron/issues

For React issues, visit: https://github.com/facebook/react/issues
