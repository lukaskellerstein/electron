# Electron + React Headless Sample

This sample project demonstrates how to run a React application inside Electron with support for both normal and headless modes.

## Features

- React 18 with Vite for fast development
- Electron integration with headless mode support
- npm scripts for easy execution
- Production build support

## Project Structure

```
.
├── main.js                 # Electron main process
├── package.json            # Dependencies and scripts
├── vite.config.js          # Vite configuration
├── index.html              # HTML entry point
└── src/
    ├── main.jsx            # React entry point
    ├── App.jsx             # Main React component
    ├── App.css             # App styles
    └── index.css           # Global styles
```

## Installation

```bash
npm install
```

## Usage

### Development Mode

Run React dev server and Electron together:

```bash
npm run dev
```

This will:
1. Start Vite dev server on http://localhost:5173
2. Wait for the server to be ready
3. Launch Electron with the React app

### Production Mode

#### Normal Mode (with window)

```bash
# Build React app
npm run build:react

# Run Electron with built files
npm start
```

#### Headless Mode (no window)

```bash
# Build React app
npm run build:react

# Run Electron in headless mode
npm run start:headless
```

## Headless Mode Details

When running in headless mode (`npm run start:headless`):

- The Electron window is created but not shown (`show: false`)
- The React app still loads and runs normally
- Console logs are visible in the terminal
- The app automatically quits after 5 seconds (configurable in main.js:42-46)
- Perfect for automation, testing, or background tasks

### Headless Mode Use Cases

1. **Automated Testing**: Run UI tests without displaying windows
2. **Screenshot Generation**: Capture page screenshots programmatically
3. **Data Scraping**: Extract data from web pages
4. **Background Processing**: Run computations without UI
5. **CI/CD Integration**: Execute tests in continuous integration pipelines

## Customizing Headless Behavior

Edit `main.js` to customize headless mode behavior:

```javascript
if (isHeadless) {
  console.log('Running in headless mode...');

  // Your custom logic here
  mainWindow.webContents.executeJavaScript('document.title').then(title => {
    console.log('Page title:', title);
  });

  // Example: Quit after 5 seconds
  setTimeout(() => {
    console.log('Headless execution complete, quitting...');
    app.quit();
  }, 5000);
}
```

## npm Scripts Reference

| Script | Description |
|--------|-------------|
| `npm start` | Run Electron in normal mode (shows window) |
| `npm run start:headless` | Run Electron in headless mode (no window) |
| `npm run dev` | Run development mode with hot reload |
| `npm run dev:react` | Run only React dev server |
| `npm run dev:electron` | Run only Electron (waits for React server) |
| `npm run build:react` | Build React app for production |
| `npm run preview` | Preview production build with Vite |

## Technical Details

### Electron Configuration

- **Node Integration**: Enabled for full Node.js access
- **Context Isolation**: Disabled for simpler IPC (enable in production)
- **Headless Detection**: Via `--headless` command line argument

### React Configuration

- **Build Tool**: Vite for fast HMR and optimized builds
- **Dev Server**: Port 5173 (configurable in vite.config.js)
- **Base Path**: Set to `./` for proper Electron file loading

## Troubleshooting

### Electron doesn't start

Make sure the React dev server is running first in development mode:

```bash
npm run dev:react
```

Then in another terminal:

```bash
npm run dev:electron
```

### Window shows in headless mode

Check that you're using the correct script:

```bash
npm run start:headless  # Correct
npm start               # This will show the window
```

### Build errors

Clear node_modules and reinstall:

```bash
rm -rf node_modules package-lock.json
npm install
```

## License

MIT
