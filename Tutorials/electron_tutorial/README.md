# Electron Tutorial Projects

Complete implementation of 6 progressive Electron tutorial projects, from beginner to production-ready applications.

## Overview

This tutorial series teaches Electron development through hands-on projects. Each project introduces new concepts and builds upon previous knowledge.

## Prerequisites

- Node.js (v16 or higher)
- npm (v7 or higher)
- Basic knowledge of JavaScript, HTML, and CSS

## Projects

### 1. Hello World App (Beginner - 30 minutes)
**Location**: `project1-hello-world/`

Learn the basics of Electron:
- Main process vs Renderer process architecture
- Creating BrowserWindow
- Preload scripts and contextBridge
- Security settings (contextIsolation, nodeIntegration)
- App lifecycle events

```bash
cd project1-hello-world
npm install
npm start
```

### 2. Note Taking App (Intermediate - 2-3 hours)
**Location**: `project2-note-taker/`

Master IPC communication and file operations:
- IPC communication (ipcMain/ipcRenderer)
- File system operations (fs module)
- Dialog boxes (save/open)
- Application menus
- Keyboard shortcuts

```bash
cd project2-note-taker
npm install
npm start
```

### 3. System Monitor (Intermediate - 2-3 hours)
**Location**: `project3-system-monitor/`

Real-time data updates and system integration:
- Using Node.js system modules (os module)
- Real-time data updates with intervals
- Charts and visualization (Chart.js)
- System tray icons
- Notifications

```bash
cd project3-system-monitor
npm install
npm start
```

### 4. File Browser (Advanced - 3-4 hours)
**Location**: `project4-file-browser/`

Complex file operations and native integration:
- File system navigation
- Context menus (right-click)
- File operations (copy, move, delete, rename)
- Shell integration (open in Finder/Explorer)
- Path validation and security
- Breadcrumb navigation

```bash
cd project4-file-browser
npm install
npm start
```

### 5. Multi-Window Manager (Advanced - 3-4 hours)
**Location**: `project5-multi-window/`

Master window lifecycle and inter-window communication:
- Creating child windows
- Modal windows
- Parent-child window relationships
- Inter-window communication patterns
- Window state management
- Single-instance windows

```bash
cd project5-multi-window
npm install
npm start
```

### 6. Production-Ready App (Advanced - 4-6 hours)
**Location**: `project6-production-app/`

Complete production application with build configuration:
- App packaging with electron-builder
- Code signing preparation
- Auto-updates configuration
- Platform-specific builds (DMG, NSIS, AppImage)
- Professional UI and error handling
- Application menus and shortcuts

```bash
cd project6-production-app
npm install
npm start

# Build for production
npm run build
```

## Learning Path

Follow this recommended sequence:

1. **Start with Project 1**: Understand the basic Electron architecture
2. **Build Project 2**: Learn IPC and file operations
3. **Try Project 3**: Work with real-time data and system APIs
4. **Create Project 4**: Master complex file operations
5. **Tackle Project 5**: Handle multi-window scenarios
6. **Complete Project 6**: Package for distribution

## Key Concepts Covered

### Security
- Context isolation
- Node integration disabled
- Preload scripts for safe IPC
- Content Security Policy
- Path validation

### Architecture
- Main process vs Renderer process
- IPC communication patterns
- Window lifecycle management
- State management

### APIs
- File system operations
- System information (os module)
- Shell integration
- Dialog boxes
- Menus and shortcuts
- Tray icons

### Production
- electron-builder configuration
- Multi-platform builds
- Auto-updates
- Code signing
- Distribution

## Project Structure

Each project follows a consistent structure:

```
project-name/
├── package.json          # Dependencies and scripts
├── main.js              # Main process (or src/main/main.js)
├── preload.js           # Preload script (or src/preload/preload.js)
├── renderer/            # Renderer process files
│   ├── index.html       # HTML structure
│   ├── styles.css       # Styling
│   └── app.js           # Frontend logic
└── README.md            # Project-specific documentation
```

## Common Commands

For any project:

```bash
# Install dependencies
npm install

# Run in development mode
npm start

# Run with logging (debugging)
npm run dev

# Build for production (Project 6)
npm run build
```

## Troubleshooting

### Window doesn't open
- Check console for errors
- Verify main.js path in package.json
- Ensure all files exist

### IPC not working
- Verify preload script is loaded
- Check contextBridge usage
- Confirm handler registration in main process
- Look for typos in channel names

### High memory usage
- Use `webContents.session.clearCache()`
- Implement proper cleanup in `closed` event
- Check for memory leaks in intervals

## Next Steps

After completing these projects:

1. **Build Your Own App**: Apply learned concepts to your own ideas
2. **Explore Advanced Topics**:
   - Native Node modules
   - Automated testing (Playwright)
   - CI/CD pipelines
   - Database integration
3. **Contribute**: Share your projects with the community

## Resources

- [Official Electron Docs](https://www.electronjs.org/docs)
- [Electron Fiddle](https://www.electronjs.org/fiddle) - Interactive playground
- [Awesome Electron](https://github.com/sindresorhus/awesome-electron) - Curated resources
- [Security Checklist](https://www.electronjs.org/docs/tutorial/security)

## Best Practices

### Security
✅ Always use `contextIsolation: true`
✅ Set `nodeIntegration: false`
✅ Use preload scripts for IPC
✅ Validate all IPC messages
✅ Set Content Security Policy
✅ Keep Electron updated

### Performance
✅ Use `ready-to-show` event to prevent flashing
✅ Lazy load heavy components
✅ Batch IPC calls when possible
✅ Optimize bundle size
✅ Use web workers for heavy computation

### Code Quality
✅ Keep functions small and focused
✅ Handle all errors explicitly
✅ Use meaningful variable names
✅ Add comments for complex logic
✅ Follow consistent code style

## Contributing

Found an issue or want to improve a tutorial? Contributions are welcome!

## License

MIT License - Feel free to use these projects for learning and building your own applications.

---

**Happy Learning!** 🚀

Each project is self-contained and fully functional. Start with Project 1 and progress through each one to master Electron development.
