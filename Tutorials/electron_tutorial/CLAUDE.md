# Electron Tutorial Implementation Guide for Claude Code

## Overview

This guide helps Claude Code implement the Electron tutorial projects step-by-step. Each project builds on previous concepts and introduces new Electron features.

## Prerequisites Check

Before starting, ensure:

1. Node.js is installed (check with `node --version`)
2. npm is available (check with `npm --version`)
3. User has basic understanding of JavaScript, HTML, and CSS

## Project Implementation Order

### Project 1: Hello World App (30 minutes)

**Complexity**: Beginner
**Goal**: Learn basic Electron structure

#### Implementation Steps:

1. **Create project directory**

   ```bash
   mkdir hello-electron && cd hello-electron
   ```

2. **Initialize npm and install Electron**

   ```bash
   npm init -y
   npm install --save-dev electron@^28.0.0
   ```

3. **Create files in this order:**

   - `package.json` - Update with correct main entry and scripts
   - `main.js` - Main process (window creation and lifecycle)
   - `preload.js` - Bridge between main and renderer
   - `index.html` - UI with inline styles and scripts

4. **Key concepts to explain:**

   - Main process vs Renderer process architecture
   - BrowserWindow creation and configuration
   - webPreferences security settings (contextIsolation, nodeIntegration)
   - preload script and contextBridge API
   - App lifecycle events (ready, window-all-closed, activate)

5. **Test the application:**

   ```bash
   npm start
   ```

6. **Expected result:**
   - Window opens showing "Hello Electron"
   - Displays platform information and version numbers
   - Gradient background with glassmorphic card design

#### Troubleshooting Common Issues:

- If window doesn't open: Check main.js for errors in console
- If versions don't show: Verify preload.js is correctly loaded
- If styles don't apply: Check CSP in HTML head

---

### Project 2: Note Taking App (2-3 hours)

**Complexity**: Intermediate
**Goal**: Master IPC communication and file operations

#### Implementation Steps:

1. **Create project structure**

   ```bash
   mkdir note-taker && cd note-taker
   mkdir renderer
   ```

2. **Install dependencies**

   ```bash
   npm init -y
   npm install --save-dev electron@^28.0.0
   ```

3. **Create files in order:**

   - `main.js` - IPC handlers, file dialogs, menu creation
   - `preload.js` - Expose IPC methods to renderer
   - `renderer/index.html` - UI structure
   - `renderer/styles.css` - Styling
   - `renderer/renderer.js` - Frontend logic

4. **Key concepts to explain:**

   - IPC communication patterns (invoke/handle)
   - Dialog API for file selection
   - File system operations with fs.promises
   - Menu creation (application menu and shortcuts)
   - Event listeners for menu actions
   - State management in renderer

5. **Features to implement:**

   - Create new note
   - Save note to file system
   - Load note from file system
   - Character and word count
   - Keyboard shortcuts (Cmd/Ctrl+N, Cmd/Ctrl+S)
   - Visual feedback for save status

6. **Testing checklist:**
   - [ ] New note clears content
   - [ ] Save dialog appears and saves correctly
   - [ ] Load dialog appears and loads correctly
   - [ ] Stats update on typing
   - [ ] Keyboard shortcuts work
   - [ ] Menu items trigger correct actions

#### Security Considerations:

- Never enable nodeIntegration in renderer
- Always use preload script for IPC
- Validate file paths before operations
- Use dialog API to let user choose files

---

### Project 3: System Monitor (2-3 hours)

**Complexity**: Intermediate-Advanced
**Goal**: Real-time data updates and system integration

#### Implementation Steps:

1. **Create project structure**

   ```bash
   mkdir system-monitor && cd system-monitor
   mkdir src
   ```

2. **Install dependencies**

   ```bash
   npm init -y
   npm install --save-dev electron@^28.0.0
   npm install chart.js  # For visualizations
   ```

3. **Architecture:**

   ```
   Main Process:
   - Collects system info (CPU, memory, uptime)
   - Sends updates every second via IPC
   - Creates system tray icon
   - Manages notification permissions

   Renderer Process:
   - Displays real-time charts
   - Shows system statistics
   - Updates UI smoothly
   ```

4. **Key Node.js modules to use:**

   - `os` - System information
   - `process` - CPU usage
   - `nativeImage` - Tray icons
   - `Tray` - System tray integration
   - `Notification` - System notifications

5. **Implementation details:**

   **Main Process (main.js):**

   ```javascript
   // Key functions to implement:
   - getSystemInfo() - Collect CPU, memory, uptime data
   - startMonitoring() - setInterval to send updates
   - createTray() - System tray icon with menu
   - createWindow() - Main window setup
   ```

   **Renderer Process:**

   ```javascript
   // Key features:
   - Chart.js integration for real-time graphs
   - CPU usage line chart (last 60 seconds)
   - Memory usage gauge/donut chart
   - System info cards (hostname, platform, uptime)
   - Alert system for high resource usage
   ```

6. **Advanced features:**

   - Alert when memory usage exceeds 80%
   - Hide window to tray instead of closing
   - Click tray icon to show/hide window
   - Update tray tooltip with current memory usage

7. **Testing:**
   - Verify data updates every second
   - Check tray icon behavior
   - Test notifications
   - Ensure charts render smoothly
   - Test hide/show from tray

#### Performance Tips:

- Throttle chart updates if needed
- Use requestAnimationFrame for smooth rendering
- Clear old data points to prevent memory leaks
- Optimize IPC message size

---

### Project 4: File Browser (3-4 hours)

**Complexity**: Advanced
**Goal**: Complex file operations and native integration

#### Implementation Steps:

1. **Create project structure**

   ```bash
   mkdir file-browser && cd file-browser
   mkdir src/renderer src/main
   ```

2. **Install dependencies**

   ```bash
   npm init -y
   npm install --save-dev electron@^28.0.0
   ```

3. **Core features to implement:**

   **Main Process handlers:**

   - `read-directory` - List files and folders
   - `get-file-stats` - File size, dates, permissions
   - `open-in-explorer` - shell.showItemInFolder()
   - `open-file` - shell.openPath()
   - `delete-file` - shell.trashItem()
   - `copy-file` - fs.copyFile()
   - `move-file` - fs.rename()
   - `create-folder` - fs.mkdir()

   **Renderer features:**

   - Breadcrumb navigation
   - List view and grid view toggle
   - File icons based on extension
   - Right-click context menu
   - Drag and drop support
   - File search/filter
   - Sorting (name, size, date)

4. **UI Components:**

   ```
   ┌─────────────────────────────────────┐
   │ [Back] [Forward] [Up]  /home/user   │ <- Toolbar
   ├─────────────────────────────────────┤
   │ 📁 Documents        2 GB   2d ago   │
   │ 📁 Pictures         5 GB   1w ago   │ <- File list
   │ 📄 notes.txt        12 KB  1h ago   │
   │ 📄 report.pdf       2 MB   3d ago   │
   └─────────────────────────────────────┘
   ```

5. **Context menu items:**

   - Open
   - Open in Finder/Explorer
   - Copy
   - Move
   - Rename
   - Delete (move to trash)
   - Properties

6. **Key technical challenges:**

   - Handle large directories efficiently
   - Implement file icons (use file-icon library or map extensions)
   - Prevent security issues (validate all paths)
   - Handle errors gracefully (permission denied, etc.)

7. **Testing scenarios:**
   - Navigate deeply nested folders
   - Handle special characters in filenames
   - Test with thousands of files
   - Verify permissions are respected
   - Test drag-and-drop edge cases

#### Security Critical:

- NEVER allow arbitrary path access
- Always validate paths are within allowed directories
- Use path.normalize() and path.resolve()
- Check if path attempts directory traversal
- Use shell methods instead of direct deletion

---

### Project 5: Multi-Window Manager (3-4 hours)

**Complexity**: Advanced
**Goal**: Master window lifecycle and inter-window communication

#### Implementation Steps:

1. **Create project structure**

   ```bash
   mkdir multi-window && cd multi-window
   mkdir windows
   ```

2. **Window types to implement:**

   - Main window (parent)
   - Child windows
   - Modal dialogs
   - Frameless windows
   - Splash screen

3. **Key features:**

   **Window Management:**

   - Track all open windows in a Map
   - Create windows with parent relationships
   - Handle window close events properly
   - Restore window positions on reopen
   - Support multiple instances of same window type

   **Inter-Window Communication:**

   - Send message to specific window by ID
   - Broadcast to all windows
   - Request-response pattern between windows
   - Share state between windows

4. **Implementation architecture:**

   **Main Process:**

   ```javascript
   const windows = new Map();

   // Window factory
   function createWindow(type, options) {
     const window = new BrowserWindow({
       ...baseConfig,
       ...options,
       parent: options.parent ? windows.get(options.parent) : null,
     });

     windows.set(window.id, { window, type });
     return window.id;
   }

   // Message routing
   function sendToWindow(windowId, channel, data) {
     const win = windows.get(windowId);
     win?.window.webContents.send(channel, data);
   }
   ```

   **Window Types:**

   a) **Main Window** (`windows/main.html`)

   - Dashboard showing all open windows
   - Buttons to create different window types
   - Status of each window

   b) **Editor Window** (`windows/editor.html`)

   - Text editor that can save/load
   - Can be opened multiple times
   - Each instance is independent

   c) **Settings Window** (`windows/settings.html`)

   - Modal window
   - Single instance (don't allow duplicates)
   - Changes apply to all windows

   d) **Splash Screen** (`windows/splash.html`)

   - Frameless window
   - No parent
   - Auto-close after loading

5. **Advanced features:**

   - Window state persistence (position, size)
   - Prevent duplicate windows
   - Cascade new windows
   - Remember which windows were open
   - Restore session on app restart

6. **Communication patterns:**

   ```javascript
   // Pattern 1: Request-Response
   // Child asks parent for data
   ipcRenderer.invoke("get-data-from-parent", windowId);

   // Pattern 2: Broadcast
   // One window notifies all others
   ipcRenderer.invoke("broadcast-update", { data });

   // Pattern 3: Direct messaging
   // Window A sends to Window B
   ipcRenderer.invoke("send-to-window", {
     targetId,
     message,
   });
   ```

7. **Testing:**
   - Open multiple windows of same type
   - Verify parent-child relationships
   - Test closing windows in different orders
   - Check memory leaks (windows not cleaned up)
   - Verify modal behavior blocks parent
   - Test communication between windows

#### Common Pitfalls:

- Forgetting to remove window from Map on close
- Not checking if window still exists before sending messages
- Circular parent-child relationships
- Memory leaks from event listeners

---

### Project 6: Production-Ready App with Build & Distribution (4-6 hours)

**Complexity**: Advanced
**Goal**: Master app packaging, code signing, and distribution

#### Implementation Steps:

1. **Create comprehensive project structure**

   ```bash
   mkdir production-app && cd production-app
   mkdir -p src/{main,preload,renderer} build assets
   ```

2. **Install all dependencies**

   ```bash
   npm init -y
   npm install --save-dev electron@^28.0.0 electron-builder@^24.9.1
   npm install electron-updater@^6.1.7
   ```

3. **Implementation order:**

   **Phase 1: Core Application (1-2 hours)**

   - Set up package.json with build configuration
   - Create main process (main.js) with proper lifecycle
   - Implement updater.js for auto-update logic
   - Create menu.js for application menu
   - Set up preload.js for secure IPC
   - Build renderer (HTML, CSS, JS)

   **Phase 2: Build Configuration (1 hour)**

   - Configure electron-builder in package.json
   - Create electron-builder.yml (optional alternative)
   - Set up platform-specific configurations
   - Configure auto-update provider (GitHub releases)

   **Phase 3: Icons & Assets (30 mins)**

   - Create or convert icons for all platforms
   - Set up DMG background (macOS)
   - Create entitlements file (macOS)
   - Organize build resources

   **Phase 4: Build & Test (1-2 hours)**

   - Test application in development
   - Build for current platform
   - Test installation process
   - Verify all features work in built app

   **Phase 5: Distribution Setup (1 hour)**

   - Set up GitHub repository for releases
   - Configure CI/CD (GitHub Actions)
   - Test auto-update mechanism
   - Create distribution documentation

4. **Key technical concepts:**

   **Package.json Build Configuration:**

   - `appId`: Unique identifier for the app
   - `productName`: Display name
   - `directories`: Build resource locations
   - `files`: What to include in build
   - Platform-specific targets (dmg, nsis, AppImage)
   - Code signing configuration
   - Auto-update publisher configuration

   **Main Process Architecture:**

   ```
   main.js
   ├── Window management
   ├── App lifecycle events
   ├── Menu creation
   ├── Auto-updater initialization
   └── IPC handlers

   updater.js
   ├── Auto-updater configuration
   ├── Update checking logic
   ├── Download progress tracking
   ├── Update installation handling
   └── User notifications

   menu.js
   ├── Platform-specific menus
   ├── Keyboard shortcuts
   ├── Menu event handlers
   └── Dynamic menu items
   ```

   **Auto-Update Flow:**

   ```
   App Start
   ├── Check for updates (background)
   ├── Update available? → Notify user
   ├── User confirms → Download update
   ├── Download complete → Prompt to restart
   └── Restart → Install update
   ```

5. **Build Configuration Details:**

   **macOS Targets:**

   - **DMG**: Disk image installer (most common)
   - **ZIP**: Portable version
   - **PKG**: macOS package installer
   - Support both Intel (x64) and Apple Silicon (arm64)

   **Windows Targets:**

   - **NSIS**: Advanced installer with options
   - **Portable**: Single .exe file (no installation)
   - **MSI**: Windows Installer package
   - Support x64 and x86 (32-bit)

   **Linux Targets:**

   - **AppImage**: Portable, single file
   - **deb**: Debian/Ubuntu package
   - **rpm**: RedHat/Fedora package
   - **snap**: Snap package

6. **Icon Creation Process:**

   Start with a 1024x1024 PNG with transparency:

   **For macOS (.icns):**

   ```bash
   mkdir MyIcon.iconset
   # Create all required sizes
   sips -z 16 16     icon.png --out MyIcon.iconset/icon_16x16.png
   sips -z 32 32     icon.png --out MyIcon.iconset/icon_16x16@2x.png
   # ... (all other sizes)
   iconutil -c icns MyIcon.iconset
   mv MyIcon.icns build/icon.icns
   ```

   **For Windows (.ico):**

   - Use online converter or ImageMagick
   - Must include: 256x256, 128x128, 64x64, 48x48, 32x32, 16x16

   **For Linux (.png):**

   - Simple 512x512 PNG file

7. **Code Signing Setup:**

   **macOS (most complex):**

   - Requires Apple Developer Account ($99/year)
   - Need Developer ID Application certificate
   - Must notarize app for macOS 10.15+
   - Set up entitlements file
   - Configure in build settings

   **Windows:**

   - Requires code signing certificate ($50-$400/year)
   - From DigiCert, Sectigo, or similar
   - Set certificate file and password
   - Optional: Timestamp server

   **Linux:**

   - No signing required for most distributions
   - AppImage can be signed (optional)

8. **Auto-Update Configuration:**

   **Using GitHub Releases (Free):**

   - Set `publish.provider` to "github"
   - Create GitHub personal access token
   - Use `npm run release` to publish
   - electron-updater checks GitHub API for updates

   **Using Custom Server:**

   - Set up static file server
   - Host update files and latest.yml/latest-mac.yml
   - Configure `publish.url` to your server
   - More control but more setup

9. **Testing Strategy:**

   **Development Testing:**

   - Test all features work
   - Check console for errors
   - Verify IPC communication
   - Test menu items and shortcuts

   **Build Testing:**

   - Install built application
   - Run through all features
   - Check file permissions
   - Verify icons appear correctly
   - Test on clean OS install

   **Update Testing:**

   - Build version 1.0.0
   - Install it
   - Build version 1.0.1
   - Publish to GitHub
   - Check if 1.0.0 detects and installs 1.0.1

10. **Common Build Issues & Solutions:**

    **Issue: "Cannot find module"**

    - Solution: Check files array in package.json
    - Ensure all required files are included

    **Issue: Icons not showing**

    - Solution: Verify icon file paths
    - Check icon format and sizes

    **Issue: Code signing fails**

    - Solution: Verify certificate installation
    - Check password is correct
    - Ensure certificate is not expired

    **Issue: App won't start after build**

    - Solution: Check main entry point
    - Verify all paths are correct (use \_\_dirname)
    - Test without packaging first

    **Issue: Auto-update not working**

    - Solution: Check publish configuration
    - Verify GitHub token permissions
    - Check console for error messages
    - Ensure latest.yml exists in release

11. **CI/CD Setup (GitHub Actions):**

    Create `.github/workflows/build.yml`:

    - Trigger on version tags (v1.0.0)
    - Build on all platforms (matrix strategy)
    - Run tests before building
    - Upload artifacts
    - Create GitHub release automatically

12. **Distribution Checklist:**

    Before releasing to users:

    - [ ] Version number incremented
    - [ ] All features tested
    - [ ] Icons created and tested
    - [ ] Build succeeds on all platforms
    - [ ] Installation tested on each platform
    - [ ] Code signed (if certificates available)
    - [ ] Auto-update tested
    - [ ] Release notes written
    - [ ] README updated
    - [ ] License file included
    - [ ] Privacy policy (if collecting data)
    - [ ] Terms of service (if applicable)

13. **File Size Optimization:**

    Ways to reduce build size:

    - Use `asar` archive (default)
    - Exclude unnecessary files
    - Use `prune: true` to remove dev dependencies
    - Minimize renderer assets
    - Use compression for images
    - Consider lazy loading

14. **Security Hardening:**

    Production security checklist:

    - [ ] contextIsolation: true
    - [ ] nodeIntegration: false
    - [ ] sandbox: true
    - [ ] Content Security Policy set
    - [ ] Remote content loaded over HTTPS only
    - [ ] Validate all IPC messages
    - [ ] Keep Electron updated
    - [ ] Sign code for all platforms
    - [ ] Use secure auto-update (HTTPS)
    - [ ] Handle errors without exposing internals

15. **Monitoring & Analytics (Optional):**

    Consider adding:

    - **Crash reporting**: Sentry, BugSnag
    - **Analytics**: Google Analytics, Mixpanel
    - **Update metrics**: Track update adoption
    - **Usage metrics**: Feature usage, performance

#### Expected Outcomes:

After completing this project, you will have:

- Working multi-platform installers (DMG, NSIS, AppImage)
- Auto-update system configured
- Production-ready application structure
- Understanding of build pipeline
- Knowledge of code signing process
- CI/CD pipeline template
- Distribution-ready application

#### Time Estimates:

- **Basic setup & coding**: 2-3 hours
- **Icon creation**: 30 minutes
- **Build configuration**: 1 hour
- **Testing builds**: 1-2 hours
- **CI/CD setup**: 1 hour
- **Documentation**: 30 minutes

**Total**: 4-6 hours for complete implementation

#### Common Pitfalls to Avoid:

1. **Forgetting to update version** before building
2. **Not testing on target platforms** before release
3. **Incorrect icon formats** causing build failures
4. **Missing entitlements** on macOS
5. **Not setting up auto-update** before first release
6. **Hardcoded file paths** instead of using \_\_dirname
7. **Including dev dependencies** in production build
8. **Not handling platform differences** in code
9. **Forgetting to set CSP** headers
10. **Not planning for updates** from day one

---

## Advanced Topics to Cover

### 1. Auto-Updater

**When to implement**: After Project 2 or 3

**Steps:**

1. Install electron-updater: `npm install electron-updater`
2. Set up update server or use GitHub releases
3. Add update checking in main process
4. Implement update notification in renderer
5. Handle download and install

**Key points:**

- Check for updates on app startup
- Don't interrupt user workflow
- Show progress during download
- Require confirmation before restart
- Handle errors gracefully

### 2. Native Node Modules

**When to implement**: As needed for specific projects

**Example modules:**

- `better-sqlite3` - Database
- `node-pty` - Terminal emulation
- `native-keymap` - Keyboard layout
- `node-mac-permissions` - macOS permissions

**Rebuild process:**

```bash
npm install --save-dev electron-rebuild
npx electron-rebuild
```

### 3. Application Packaging

**When to implement**: After completing Project 2

**Using electron-builder:**

```bash
npm install --save-dev electron-builder

# Add to package.json
"scripts": {
  "build": "electron-builder",
  "build:mac": "electron-builder --mac",
  "build:win": "electron-builder --win",
  "build:linux": "electron-builder --linux"
}

# Build
npm run build
```

**Build configuration:**

- Set appId
- Configure icons
- Choose installer type (DMG, NSIS, AppImage)
- Code signing certificates
- Auto-update configuration

### 4. Testing

**Frameworks to use:**

- Playwright for E2E testing
- Jest for unit testing
- Spectron (deprecated, but still used)

**Example test:**

```javascript
const { _electron: electron } = require("playwright");

test("app launches", async () => {
  const app = await electron.launch({ args: ["."] });
  const window = await app.firstWindow();

  expect(await window.title()).toBe("My App");

  await app.close();
});
```

---

## Implementation Best Practices

### Security Checklist

- [ ] `contextIsolation: true` in all windows
- [ ] `nodeIntegration: false` in all windows
- [ ] Use preload scripts for IPC
- [ ] Validate all IPC messages
- [ ] Set Content Security Policy
- [ ] Don't trust renderer input
- [ ] Use parameterized queries for databases
- [ ] Keep Electron updated

### Performance Optimization

- Use `BrowserWindow.once('ready-to-show')` to prevent flash
- Lazy load heavy components
- Implement virtual scrolling for large lists
- Batch IPC calls when possible
- Use web workers for heavy computation
- Optimize bundle size with webpack/vite

### Code Organization

```
project/
├── main/
│   ├── index.js
│   ├── windows.js
│   ├── ipc-handlers.js
│   └── menu.js
├── preload/
│   └── index.js
├── renderer/
│   ├── index.html
│   ├── styles.css
│   └── app.js
└── package.json
```

### Error Handling

```javascript
// Main process
ipcMain.handle("risky-operation", async (event, data) => {
  try {
    const result = await doSomething(data);
    return { success: true, data: result };
  } catch (error) {
    console.error("Operation failed:", error);
    return {
      success: false,
      error: error.message,
    };
  }
});

// Renderer process
try {
  const result = await window.electronAPI.riskyOperation(data);
  if (result.success) {
    // Handle success
  } else {
    // Show error to user
  }
} catch (error) {
  // Handle unexpected errors
}
```

---

## Debugging Tips

### Main Process Debugging

```bash
# Enable source maps
electron --inspect=5858 .

# Then attach Chrome DevTools to:
chrome://inspect
```

### Renderer Process Debugging

```javascript
// In main.js
mainWindow.webContents.openDevTools();
```

### Logging

```javascript
// Use electron-log for better logging
const log = require("electron-log");

log.info("Application started");
log.error("Something went wrong", error);
```

---

## Common Issues and Solutions

### Issue: Window flashes white on load

**Solution**:

```javascript
const window = new BrowserWindow({
  show: false,
  backgroundColor: "#2e2c29",
});

window.once("ready-to-show", () => {
  window.show();
});
```

### Issue: IPC not working

**Checklist:**

1. Is preload script loaded correctly?
2. Is contextBridge used properly?
3. Is the handler registered in main process?
4. Check for typos in channel names
5. Verify data is serializable

### Issue: High memory usage

**Solutions:**

- Use `webContents.session.clearCache()`
- Implement proper cleanup in `closed` event
- Don't store large data in memory
- Use streams for large files

### Issue: App won't package

**Common causes:**

- Native modules not rebuilt
- Missing dependencies in package.json
- Incorrect build configuration
- Path issues in code

---

## Next Steps After Tutorial

### Project Ideas

1. **Markdown Editor**

   - Live preview
   - Syntax highlighting
   - Export to HTML/PDF

2. **Todo App with Database**

   - SQLite integration
   - Categories and tags
   - Search and filter

3. **Music Player**

   - Audio playback
   - Playlist management
   - Lyrics display

4. **Screenshot Tool**

   - Capture screen regions
   - Edit and annotate
   - Upload to cloud

5. **Password Manager**
   - Encryption
   - Auto-fill integration
   - Secure password generator

### Learning Resources

- Official Electron docs
- Electron Fiddle (interactive playground)
- GitHub: awesome-electron
- YouTube: Traversy Media, Fireship
- Courses: Udemy, Frontend Masters

---

## Implementation Workflow for Claude Code

### For Each Project:

1. **Setup Phase**

   - Create project directory
   - Initialize npm
   - Install dependencies
   - Create file structure

2. **Implementation Phase**

   - Start with main.js (always first)
   - Then preload.js
   - Then HTML/CSS
   - Finally renderer JavaScript
   - Test after each major addition

3. **Testing Phase**

   - Manual testing of all features
   - Check console for errors
   - Test edge cases
   - Verify security settings

4. **Documentation Phase**
   - Add code comments
   - Create README
   - Document any quirks
   - List dependencies

### When User Asks to Implement:

1. **Clarify requirements:**

   - Which project number?
   - Any customizations needed?
   - Skip any features?

2. **Confirm environment:**

   - Node.js installed?
   - Any specific OS requirements?
   - Existing project or new?

3. **Implement step-by-step:**

   - Show each file as created
   - Explain key concepts
   - Highlight security considerations
   - Point out areas to customize

4. **Provide run instructions:**
   - How to install dependencies
   - How to start the app
   - How to debug if issues arise
   - How to build for production

### Code Style Guidelines:

- Use async/await over promises
- Prefer const over let
- Use template literals
- Add JSDoc comments for functions
- Handle all errors explicitly
- Use meaningful variable names
- Keep functions focused and small

---

## Conclusion

This guide provides a complete roadmap for implementing all five Electron projects. Each project builds on the previous one, introducing new concepts and features progressively. By following this guide, users will gain a solid understanding of Electron development and be prepared to build professional desktop applications.

Remember: Security first, performance second, features third!
