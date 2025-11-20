# Electron Tutorial: Learn by Building

## Table of Contents

1. [Introduction to Electron](#introduction)
2. [Project 1: Hello World App](#project-1-hello-world)
3. [Project 2: Note Taking App](#project-2-note-taker)
4. [Project 3: System Monitor](#project-3-system-monitor)
5. [Project 4: File Browser](#project-4-file-browser)
6. [Project 5: Multi-Window Manager](#project-5-multi-window)
7. [Project 6: Production-Ready App with Build & Distribution](#project-6-production-build)
8. [Advanced Concepts](#advanced-concepts)

---

## Introduction to Electron {#introduction}

### What is Electron?

Electron is a framework for building cross-platform desktop applications using web technologies (HTML, CSS, JavaScript). It combines Chromium (for rendering) and Node.js (for backend capabilities).

### Core Concepts

#### 1. **Main Process vs Renderer Process**

- **Main Process**: Runs Node.js, manages application lifecycle, creates windows
- **Renderer Process**: Runs in each window, displays the UI, isolated for security
- Communication happens via IPC (Inter-Process Communication)

#### 2. **Process Architecture**

```
Main Process (Node.js)
    ├── BrowserWindow 1 (Renderer Process)
    ├── BrowserWindow 2 (Renderer Process)
    └── BrowserWindow 3 (Renderer Process)
```

#### 3. **Key Electron Modules**

- `app`: Control application lifecycle
- `BrowserWindow`: Create and manage windows
- `ipcMain/ipcRenderer`: Inter-process communication
- `dialog`: Show native system dialogs
- `Menu`: Create native application menus
- `Tray`: System tray icon
- `globalShortcut`: Register keyboard shortcuts

---

## Project 1: Hello World App {#project-1-hello-world}

### Goal

Learn the basic structure of an Electron app and understand the Main/Renderer process split.

### Project Structure

```
hello-electron/
├── package.json
├── main.js          # Main process
├── preload.js       # Bridge between main and renderer
└── index.html       # Renderer process UI
```

### Key Concepts Learned

- Basic Electron app structure
- Creating a BrowserWindow
- Loading HTML files
- Setting up the preload script
- Basic app lifecycle events

### Implementation

**package.json**

```json
{
  "name": "hello-electron",
  "version": "1.0.0",
  "main": "main.js",
  "scripts": {
    "start": "electron .",
    "dev": "electron . --enable-logging"
  },
  "devDependencies": {
    "electron": "^28.0.0"
  }
}
```

**main.js**

```javascript
const { app, BrowserWindow } = require("electron");
const path = require("path");

// Keep a global reference to prevent garbage collection
let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true, // Security: isolate renderer from Node
      nodeIntegration: false, // Security: disable Node in renderer
    },
  });

  mainWindow.loadFile("index.html");

  // Open DevTools in development
  // mainWindow.webContents.openDevTools();

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

// App lifecycle events
app.whenReady().then(() => {
  createWindow();

  // macOS: Re-create window when dock icon clicked
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Windows/Linux: Quit when all windows closed
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
```

**preload.js**

```javascript
const { contextBridge } = require("electron");

// Expose safe APIs to renderer process
contextBridge.exposeInMainWorld("electronAPI", {
  platform: process.platform,
  versions: {
    node: process.versions.node,
    chrome: process.versions.chrome,
    electron: process.versions.electron,
  },
});
```

**index.html**

```html
<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <meta
      http-equiv="Content-Security-Policy"
      content="default-src 'self'; script-src 'self'"
    />
    <title>Hello Electron</title>
    <style>
      body {
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
          Oxygen, Ubuntu, Cantarell, sans-serif;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 100vh;
        margin: 0;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
      }
      .container {
        text-align: center;
        background: rgba(255, 255, 255, 0.1);
        padding: 3rem;
        border-radius: 20px;
        backdrop-filter: blur(10px);
      }
      h1 {
        margin: 0 0 1rem 0;
        font-size: 3rem;
      }
      .info {
        margin: 1rem 0;
        padding: 1rem;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 10px;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <h1>🚀 Hello Electron!</h1>
      <p>Your first desktop app is running</p>
      <div class="info" id="info">
        <p>Loading system info...</p>
      </div>
    </div>

    <script>
      // Access the APIs exposed via preload
      const info = document.getElementById("info");
      const { platform, versions } = window.electronAPI;

      info.innerHTML = `
      <p><strong>Platform:</strong> ${platform}</p>
      <p><strong>Node:</strong> ${versions.node}</p>
      <p><strong>Chrome:</strong> ${versions.chrome}</p>
      <p><strong>Electron:</strong> ${versions.electron}</p>
    `;
    </script>
  </body>
</html>
```

### Running the App

```bash
cd hello-electron
npm install
npm start
```

---

## Project 2: Note Taking App {#project-2-note-taker}

### Goal

Learn IPC communication, file system operations, and state management.

### Project Structure

```
note-taker/
├── package.json
├── main.js
├── preload.js
└── renderer/
    ├── index.html
    ├── styles.css
    └── renderer.js
```

### Key Concepts Learned

- IPC communication (ipcMain/ipcRenderer)
- File system operations (fs module)
- Context menus
- Dialog boxes
- Persisting application data

### Implementation

**main.js**

```javascript
const { app, BrowserWindow, ipcMain, dialog, Menu } = require("electron");
const path = require("path");
const fs = require("fs").promises;

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile("renderer/index.html");

  // Create application menu
  createMenu();
}

function createMenu() {
  const template = [
    {
      label: "File",
      submenu: [
        {
          label: "New Note",
          accelerator: "CmdOrCtrl+N",
          click: () => mainWindow.webContents.send("new-note"),
        },
        {
          label: "Save Note",
          accelerator: "CmdOrCtrl+S",
          click: () => mainWindow.webContents.send("save-note"),
        },
        { type: "separator" },
        {
          label: "Exit",
          accelerator: "CmdOrCtrl+Q",
          click: () => app.quit(),
        },
      ],
    },
    {
      label: "Edit",
      submenu: [
        { role: "undo" },
        { role: "redo" },
        { type: "separator" },
        { role: "cut" },
        { role: "copy" },
        { role: "paste" },
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

// IPC Handlers
ipcMain.handle("save-note", async (event, { title, content }) => {
  const { filePath, canceled } = await dialog.showSaveDialog(mainWindow, {
    title: "Save Note",
    defaultPath: `${title || "Untitled"}.txt`,
    filters: [
      { name: "Text Files", extensions: ["txt"] },
      { name: "Markdown Files", extensions: ["md"] },
      { name: "All Files", extensions: ["*"] },
    ],
  });

  if (canceled) return { success: false };

  try {
    await fs.writeFile(filePath, content, "utf8");
    return { success: true, filePath };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle("load-note", async () => {
  const { filePaths, canceled } = await dialog.showOpenDialog(mainWindow, {
    title: "Open Note",
    properties: ["openFile"],
    filters: [
      { name: "Text Files", extensions: ["txt", "md"] },
      { name: "All Files", extensions: ["*"] },
    ],
  });

  if (canceled || filePaths.length === 0) {
    return { success: false };
  }

  try {
    const content = await fs.readFile(filePaths[0], "utf8");
    const title = path.basename(filePaths[0], path.extname(filePaths[0]));
    return { success: true, title, content, filePath: filePaths[0] };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle("get-app-path", () => {
  return app.getPath("userData");
});

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
```

**preload.js**

```javascript
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  saveNote: (note) => ipcRenderer.invoke("save-note", note),
  loadNote: () => ipcRenderer.invoke("load-note"),
  getAppPath: () => ipcRenderer.invoke("get-app-path"),

  // Listen for menu events
  onNewNote: (callback) => ipcRenderer.on("new-note", callback),
  onSaveNote: (callback) => ipcRenderer.on("save-note", callback),
});
```

**renderer/index.html**

```html
<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <meta
      http-equiv="Content-Security-Policy"
      content="default-src 'self'; script-src 'self'"
    />
    <title>Note Taker</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <div class="app">
      <header class="header">
        <h1>📝 Note Taker</h1>
        <div class="header-buttons">
          <button id="newBtn" class="btn btn-primary">New</button>
          <button id="loadBtn" class="btn btn-secondary">Open</button>
          <button id="saveBtn" class="btn btn-success">Save</button>
        </div>
      </header>

      <div class="editor-container">
        <div class="note-info">
          <input
            type="text"
            id="noteTitle"
            placeholder="Untitled Note"
            class="note-title"
          />
          <span id="saveStatus" class="save-status"></span>
        </div>
        <textarea
          id="noteContent"
          class="note-content"
          placeholder="Start typing your note..."
        ></textarea>
      </div>

      <footer class="footer">
        <span id="charCount">0 characters</span>
        <span id="wordCount">0 words</span>
      </footer>
    </div>

    <script src="renderer.js"></script>
  </body>
</html>
```

**renderer/styles.css**

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen,
    Ubuntu, Cantarell, sans-serif;
  height: 100vh;
  overflow: hidden;
}

.app {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.header h1 {
  font-size: 1.5rem;
  font-weight: 600;
}

.header-buttons {
  display: flex;
  gap: 0.5rem;
}

.btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.2s;
  font-weight: 500;
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.btn-primary {
  background: white;
  color: #667eea;
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.2);
  color: white;
}

.btn-success {
  background: #48bb78;
  color: white;
}

.editor-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 2rem;
  overflow: hidden;
}

.note-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.note-title {
  flex: 1;
  font-size: 1.5rem;
  font-weight: 600;
  border: none;
  border-bottom: 2px solid #e2e8f0;
  padding: 0.5rem 0;
  outline: none;
  transition: border-color 0.2s;
}

.note-title:focus {
  border-bottom-color: #667eea;
}

.save-status {
  font-size: 0.9rem;
  color: #718096;
  margin-left: 1rem;
}

.note-content {
  flex: 1;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1.5rem;
  font-size: 1rem;
  line-height: 1.6;
  resize: none;
  outline: none;
  transition: border-color 0.2s;
}

.note-content:focus {
  border-color: #667eea;
}

.footer {
  background: #f7fafc;
  padding: 0.75rem 2rem;
  display: flex;
  justify-content: space-between;
  border-top: 1px solid #e2e8f0;
  font-size: 0.9rem;
  color: #718096;
}
```

**renderer/renderer.js**

```javascript
const noteTitle = document.getElementById("noteTitle");
const noteContent = document.getElementById("noteContent");
const saveStatus = document.getElementById("saveStatus");
const charCount = document.getElementById("charCount");
const wordCount = document.getElementById("wordCount");

let currentFilePath = null;

// Button handlers
document.getElementById("newBtn").addEventListener("click", createNewNote);
document.getElementById("loadBtn").addEventListener("click", loadNote);
document.getElementById("saveBtn").addEventListener("click", saveNote);

// Menu event listeners
window.electronAPI.onNewNote(() => createNewNote());
window.electronAPI.onSaveNote(() => saveNote());

// Update stats
noteContent.addEventListener("input", updateStats);

function createNewNote() {
  if (
    noteContent.value &&
    !confirm("Create new note? Unsaved changes will be lost.")
  ) {
    return;
  }
  noteTitle.value = "";
  noteContent.value = "";
  currentFilePath = null;
  updateSaveStatus("");
  updateStats();
}

async function saveNote() {
  const note = {
    title: noteTitle.value || "Untitled",
    content: noteContent.value,
  };

  updateSaveStatus("Saving...");

  const result = await window.electronAPI.saveNote(note);

  if (result.success) {
    currentFilePath = result.filePath;
    updateSaveStatus("Saved ✓");
    setTimeout(() => updateSaveStatus(""), 2000);
  } else {
    updateSaveStatus("Save failed ✗");
  }
}

async function loadNote() {
  const result = await window.electronAPI.loadNote();

  if (result.success) {
    noteTitle.value = result.title;
    noteContent.value = result.content;
    currentFilePath = result.filePath;
    updateSaveStatus("Loaded ✓");
    updateStats();
    setTimeout(() => updateSaveStatus(""), 2000);
  }
}

function updateSaveStatus(text) {
  saveStatus.textContent = text;
}

function updateStats() {
  const text = noteContent.value;
  const chars = text.length;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  charCount.textContent = `${chars} character${chars !== 1 ? "s" : ""}`;
  wordCount.textContent = `${words} word${words !== 1 ? "s" : ""}`;
}

// Initialize
updateStats();
```

### Running the App

```bash
cd note-taker
npm install
npm start
```

---

## Project 3: System Monitor {#project-3-system-monitor}

### Goal

Learn to use Node.js modules in the main process and send real-time updates to the renderer.

### Key Concepts Learned

- Using Node.js system modules
- Real-time data updates with intervals
- Charts and visualization
- System tray icons
- Notifications

### Main Process Features

```javascript
const {
  app,
  BrowserWindow,
  ipcMain,
  Tray,
  Menu,
  nativeImage,
} = require("electron");
const os = require("os");
const path = require("path");

let mainWindow;
let tray;
let updateInterval;

function getSystemInfo() {
  const cpus = os.cpus();
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;

  return {
    cpuUsage: process.cpuUsage(),
    cpuCount: cpus.length,
    cpuModel: cpus[0].model,
    totalMemory: (totalMem / 1024 / 1024 / 1024).toFixed(2), // GB
    usedMemory: (usedMem / 1024 / 1024 / 1024).toFixed(2),
    freeMemory: (freeMem / 1024 / 1024 / 1024).toFixed(2),
    memoryUsage: ((usedMem / totalMem) * 100).toFixed(1),
    platform: os.platform(),
    uptime: os.uptime(),
    hostname: os.hostname(),
  };
}

function startMonitoring() {
  updateInterval = setInterval(() => {
    const systemInfo = getSystemInfo();
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send("system-update", systemInfo);
    }
  }, 1000);
}

function createTray() {
  // Create a simple colored icon for the tray
  const icon = nativeImage.createEmpty();
  tray = new Tray(icon);

  const contextMenu = Menu.buildFromTemplate([
    {
      label: "Show App",
      click: () => {
        mainWindow.show();
      },
    },
    {
      label: "Quit",
      click: () => {
        app.quit();
      },
    },
  ]);

  tray.setToolTip("System Monitor");
  tray.setContextMenu(contextMenu);

  tray.on("click", () => {
    mainWindow.isVisible() ? mainWindow.hide() : mainWindow.show();
  });
}
```

---

## Project 4: File Browser {#project-4-file-browser}

### Goal

Build a file system explorer with drag-and-drop, context menus, and file operations.

### Key Concepts Learned

- File system navigation
- Context menus (right-click)
- Drag and drop
- File operations (copy, move, delete)
- Shell integration (open in Finder/Explorer)

### IPC Handlers Example

```javascript
const { shell } = require("electron");
const fs = require("fs").promises;
const path = require("path");

ipcMain.handle("read-directory", async (event, dirPath) => {
  try {
    const files = await fs.readdir(dirPath, { withFileTypes: true });

    const fileList = await Promise.all(
      files.map(async (file) => {
        const fullPath = path.join(dirPath, file.name);
        const stats = await fs.stat(fullPath);

        return {
          name: file.name,
          path: fullPath,
          isDirectory: file.isDirectory(),
          size: stats.size,
          modified: stats.mtime,
          created: stats.birthtime,
        };
      })
    );

    return { success: true, files: fileList };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle("open-in-explorer", async (event, filePath) => {
  shell.showItemInFolder(filePath);
});

ipcMain.handle("delete-file", async (event, filePath) => {
  try {
    await shell.trashItem(filePath); // Moves to trash instead of permanent delete
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});
```

---

## Project 5: Multi-Window Manager {#project-5-multi-window}

### Goal

Learn to manage multiple windows, window relationships, and inter-window communication.

### Key Concepts Learned

- Creating child windows
- Modal windows
- Parent-child window relationships
- Inter-window communication
- Window state management

### Implementation Example

```javascript
const { BrowserWindow } = require("electron");

let mainWindow;
const childWindows = new Map();

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile("index.html");
}

ipcMain.handle("create-child-window", async (event, options) => {
  const child = new BrowserWindow({
    width: options.width || 600,
    height: options.height || 400,
    parent: mainWindow, // Makes this a child window
    modal: options.modal || false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const windowId = child.id;
  childWindows.set(windowId, child);

  child.loadFile(options.htmlFile);

  child.on("closed", () => {
    childWindows.delete(windowId);
    // Notify main window
    mainWindow.webContents.send("child-window-closed", windowId);
  });

  return windowId;
});

// Send message to specific window
ipcMain.handle("send-to-window", (event, { windowId, channel, data }) => {
  const window = BrowserWindow.fromId(windowId);
  if (window) {
    window.webContents.send(channel, data);
    return { success: true };
  }
  return { success: false };
});

// Broadcast to all windows
ipcMain.handle("broadcast", (event, { channel, data }) => {
  BrowserWindow.getAllWindows().forEach((window) => {
    window.webContents.send(channel, data);
  });
});
```

---

## Project 6: Production-Ready App with Build & Distribution {#project-6-production-build}

### Goal

Learn to package, sign, and distribute your Electron app for Windows, macOS, and Linux.

### Project Structure

```
production-app/
├── package.json
├── electron-builder.yml      # Build configuration
├── build/                     # Build resources
│   ├── icon.icns             # macOS icon
│   ├── icon.ico              # Windows icon
│   ├── icon.png              # Linux icon
│   └── background.png        # macOS DMG background
├── src/
│   ├── main/
│   │   ├── main.js
│   │   ├── menu.js
│   │   └── updater.js
│   ├── preload/
│   │   └── preload.js
│   └── renderer/
│       ├── index.html
│       ├── styles.css
│       └── app.js
├── assets/
│   └── images/
└── dist/                      # Built applications (gitignored)
```

### Key Concepts Learned

- App packaging with electron-builder
- Code signing for different platforms
- Auto-updates configuration
- Platform-specific builds
- DMG, NSIS, AppImage installers
- Notarization (macOS)
- Version management
- Release distribution

---

### Part A: Setting Up the Application

**package.json**

```json
{
  "name": "my-production-app",
  "productName": "My Production App",
  "version": "1.0.0",
  "description": "A production-ready Electron application",
  "author": {
    "name": "Your Name",
    "email": "your.email@example.com"
  },
  "license": "MIT",
  "main": "src/main/main.js",
  "scripts": {
    "start": "electron .",
    "dev": "electron . --enable-logging",
    "build": "electron-builder",
    "build:mac": "electron-builder --mac",
    "build:win": "electron-builder --win",
    "build:linux": "electron-builder --linux",
    "build:all": "electron-builder -mwl",
    "dist": "electron-builder --publish never",
    "release": "electron-builder --publish always",
    "postinstall": "electron-builder install-app-deps"
  },
  "dependencies": {
    "electron-updater": "^6.1.7"
  },
  "devDependencies": {
    "electron": "^28.0.0",
    "electron-builder": "^24.9.1"
  },
  "build": {
    "appId": "com.yourcompany.myproductionapp",
    "productName": "My Production App",
    "copyright": "Copyright © 2024 ${author}",
    "directories": {
      "buildResources": "build",
      "output": "dist"
    },
    "files": ["src/**/*", "assets/**/*", "package.json"],
    "extraMetadata": {
      "main": "src/main/main.js"
    },
    "mac": {
      "category": "public.app-category.productivity",
      "target": [
        {
          "target": "dmg",
          "arch": ["x64", "arm64"]
        },
        {
          "target": "zip",
          "arch": ["x64", "arm64"]
        }
      ],
      "icon": "build/icon.icns",
      "hardenedRuntime": true,
      "gatekeeperAssess": false,
      "entitlements": "build/entitlements.mac.plist",
      "entitlementsInherit": "build/entitlements.mac.plist"
    },
    "dmg": {
      "contents": [
        {
          "x": 130,
          "y": 220
        },
        {
          "x": 410,
          "y": 220,
          "type": "link",
          "path": "/Applications"
        }
      ],
      "background": "build/background.png",
      "window": {
        "width": 540,
        "height": 400
      }
    },
    "win": {
      "target": [
        {
          "target": "nsis",
          "arch": ["x64", "ia32"]
        },
        {
          "target": "portable",
          "arch": ["x64"]
        }
      ],
      "icon": "build/icon.ico",
      "publisherName": "Your Company Name",
      "verifyUpdateCodeSignature": false
    },
    "nsis": {
      "oneClick": false,
      "perMachine": false,
      "allowToChangeInstallationDirectory": true,
      "deleteAppDataOnUninstall": false,
      "createDesktopShortcut": true,
      "createStartMenuShortcut": true,
      "shortcutName": "My Production App"
    },
    "linux": {
      "target": ["AppImage", "deb", "rpm", "snap"],
      "icon": "build/icon.png",
      "category": "Utility",
      "maintainer": "your.email@example.com",
      "synopsis": "A production-ready Electron application",
      "description": "Full description of your application"
    },
    "appImage": {
      "license": "LICENSE"
    },
    "publish": {
      "provider": "github",
      "owner": "your-github-username",
      "repo": "your-repo-name",
      "releaseType": "release"
    }
  }
}
```

---

### Part B: Main Process with Auto-Updates

**src/main/main.js**

```javascript
const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const { setupAutoUpdater } = require("./updater");
const { createMenu } = require("./menu");

let mainWindow;
let isQuitting = false;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    show: false,
    backgroundColor: "#ffffff",
    webPreferences: {
      preload: path.join(__dirname, "../preload/preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
    // Platform-specific settings
    ...(process.platform === "darwin"
      ? {
          titleBarStyle: "hiddenInset",
        }
      : {}),
    ...(process.platform === "win32"
      ? {
          frame: true,
        }
      : {}),
  });

  // Load the app
  mainWindow.loadFile(path.join(__dirname, "../renderer/index.html"));

  // Show window when ready
  mainWindow.once("ready-to-show", () => {
    mainWindow.show();

    // Check for updates after window is shown
    if (!isDev()) {
      setupAutoUpdater(mainWindow);
    }
  });

  // Handle window close
  mainWindow.on("close", (event) => {
    if (!isQuitting && process.platform === "darwin") {
      event.preventDefault();
      mainWindow.hide();
    }
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  // Create application menu
  createMenu(mainWindow);

  // Open DevTools in development
  if (isDev()) {
    mainWindow.webContents.openDevTools();
  }
}

function isDev() {
  return (
    process.env.NODE_ENV === "development" ||
    process.defaultApp ||
    /[\\/]electron-prebuilt[\\/]/.test(process.execPath) ||
    /[\\/]electron[\\/]/.test(process.execPath)
  );
}

// App lifecycle
app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    } else if (mainWindow) {
      mainWindow.show();
    }
  });
});

app.on("before-quit", () => {
  isQuitting = true;
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

// IPC Handlers
ipcMain.handle("get-app-info", () => {
  return {
    name: app.getName(),
    version: app.getVersion(),
    platform: process.platform,
    arch: process.arch,
    electron: process.versions.electron,
    chrome: process.versions.chrome,
    node: process.versions.node,
  };
});

ipcMain.handle("quit-app", () => {
  isQuitting = true;
  app.quit();
});

// Handle uncaught exceptions
process.on("uncaughtException", (error) => {
  console.error("Uncaught exception:", error);
  // In production, you might want to log this to a service
});
```

**src/main/updater.js**

```javascript
const { autoUpdater } = require("electron-updater");
const { dialog } = require("electron");

let updateCheckInterval;

function setupAutoUpdater(mainWindow) {
  // Configure auto-updater
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = true;

  // Check for updates every hour
  updateCheckInterval = setInterval(() => {
    checkForUpdates(mainWindow);
  }, 60 * 60 * 1000);

  // Initial check
  setTimeout(() => {
    checkForUpdates(mainWindow);
  }, 5000);

  // Update events
  autoUpdater.on("checking-for-update", () => {
    sendStatusToWindow(mainWindow, "Checking for updates...");
  });

  autoUpdater.on("update-available", (info) => {
    sendStatusToWindow(mainWindow, "Update available");

    dialog
      .showMessageBox(mainWindow, {
        type: "info",
        title: "Update Available",
        message: `Version ${info.version} is available. Would you like to download it now?`,
        buttons: ["Download", "Later"],
        defaultId: 0,
      })
      .then((result) => {
        if (result.response === 0) {
          autoUpdater.downloadUpdate();
        }
      });
  });

  autoUpdater.on("update-not-available", () => {
    sendStatusToWindow(mainWindow, "App is up to date");
  });

  autoUpdater.on("error", (error) => {
    sendStatusToWindow(mainWindow, `Update error: ${error.message}`);
  });

  autoUpdater.on("download-progress", (progressObj) => {
    const message = `Download speed: ${
      progressObj.bytesPerSecond
    } - Downloaded ${progressObj.percent.toFixed(2)}%`;
    sendStatusToWindow(mainWindow, message);

    mainWindow.setProgressBar(progressObj.percent / 100);
  });

  autoUpdater.on("update-downloaded", (info) => {
    mainWindow.setProgressBar(-1);
    sendStatusToWindow(mainWindow, "Update downloaded");

    dialog
      .showMessageBox(mainWindow, {
        type: "info",
        title: "Update Ready",
        message:
          "Update downloaded. The application will restart to install the update.",
        buttons: ["Restart Now", "Later"],
        defaultId: 0,
      })
      .then((result) => {
        if (result.response === 0) {
          setImmediate(() => autoUpdater.quitAndInstall());
        }
      });
  });
}

function checkForUpdates(mainWindow) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    autoUpdater.checkForUpdates();
  }
}

function sendStatusToWindow(mainWindow, text) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send("update-status", text);
  }
}

function cleanup() {
  if (updateCheckInterval) {
    clearInterval(updateCheckInterval);
  }
}

module.exports = { setupAutoUpdater, checkForUpdates, cleanup };
```

**src/main/menu.js**

```javascript
const { Menu, app, shell } = require("electron");

function createMenu(mainWindow) {
  const isMac = process.platform === "darwin";

  const template = [
    // App menu (macOS only)
    ...(isMac
      ? [
          {
            label: app.name,
            submenu: [
              { role: "about" },
              { type: "separator" },
              {
                label: "Check for Updates...",
                click: () => {
                  mainWindow.webContents.send("check-for-updates");
                },
              },
              { type: "separator" },
              { role: "services" },
              { type: "separator" },
              { role: "hide" },
              { role: "hideOthers" },
              { role: "unhide" },
              { type: "separator" },
              { role: "quit" },
            ],
          },
        ]
      : []),

    // File menu
    {
      label: "File",
      submenu: [
        {
          label: "New",
          accelerator: "CmdOrCtrl+N",
          click: () => {
            mainWindow.webContents.send("menu-new");
          },
        },
        {
          label: "Open",
          accelerator: "CmdOrCtrl+O",
          click: () => {
            mainWindow.webContents.send("menu-open");
          },
        },
        { type: "separator" },
        {
          label: "Save",
          accelerator: "CmdOrCtrl+S",
          click: () => {
            mainWindow.webContents.send("menu-save");
          },
        },
        { type: "separator" },
        isMac ? { role: "close" } : { role: "quit" },
      ],
    },

    // Edit menu
    {
      label: "Edit",
      submenu: [
        { role: "undo" },
        { role: "redo" },
        { type: "separator" },
        { role: "cut" },
        { role: "copy" },
        { role: "paste" },
        ...(isMac
          ? [
              { role: "pasteAndMatchStyle" },
              { role: "delete" },
              { role: "selectAll" },
              { type: "separator" },
              {
                label: "Speech",
                submenu: [{ role: "startSpeaking" }, { role: "stopSpeaking" }],
              },
            ]
          : [{ role: "delete" }, { type: "separator" }, { role: "selectAll" }]),
      ],
    },

    // View menu
    {
      label: "View",
      submenu: [
        { role: "reload" },
        { role: "forceReload" },
        { role: "toggleDevTools" },
        { type: "separator" },
        { role: "resetZoom" },
        { role: "zoomIn" },
        { role: "zoomOut" },
        { type: "separator" },
        { role: "togglefullscreen" },
      ],
    },

    // Window menu
    {
      label: "Window",
      submenu: [
        { role: "minimize" },
        { role: "zoom" },
        ...(isMac
          ? [
              { type: "separator" },
              { role: "front" },
              { type: "separator" },
              { role: "window" },
            ]
          : [{ role: "close" }]),
      ],
    },

    // Help menu
    {
      role: "help",
      submenu: [
        {
          label: "Learn More",
          click: async () => {
            await shell.openExternal("https://your-website.com");
          },
        },
        {
          label: "Documentation",
          click: async () => {
            await shell.openExternal("https://docs.your-website.com");
          },
        },
        { type: "separator" },
        {
          label: "Report Issue",
          click: async () => {
            await shell.openExternal("https://github.com/your-repo/issues");
          },
        },
        ...(isMac
          ? []
          : [
              { type: "separator" },
              {
                label: "About",
                click: () => {
                  mainWindow.webContents.send("show-about");
                },
              },
            ]),
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

module.exports = { createMenu };
```

---

### Part C: Preload Script

**src/preload/preload.js**

```javascript
const { contextBridge, ipcRenderer } = require("electron");

// Expose protected methods
contextBridge.exposeInMainWorld("electronAPI", {
  // App info
  getAppInfo: () => ipcRenderer.invoke("get-app-info"),
  quitApp: () => ipcRenderer.invoke("quit-app"),

  // Update events
  onUpdateStatus: (callback) => {
    ipcRenderer.on("update-status", (event, status) => callback(status));
  },
  checkForUpdates: (callback) => {
    ipcRenderer.on("check-for-updates", callback);
  },

  // Menu events
  onMenuNew: (callback) => ipcRenderer.on("menu-new", callback),
  onMenuOpen: (callback) => ipcRenderer.on("menu-open", callback),
  onMenuSave: (callback) => ipcRenderer.on("menu-save", callback),
  onShowAbout: (callback) => ipcRenderer.on("show-about", callback),
});
```

---

### Part D: Renderer (UI)

**src/renderer/index.html**

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta
      http-equiv="Content-Security-Policy"
      content="default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'"
    />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My Production App</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <div class="app-container">
      <header class="app-header">
        <div class="header-content">
          <h1>🚀 Production App</h1>
          <div class="header-actions">
            <button id="aboutBtn" class="btn btn-outline">About</button>
          </div>
        </div>
      </header>

      <main class="app-main">
        <div class="content-card">
          <h2>Welcome to Your Production App</h2>
          <p>
            This is a fully configured Electron application ready for
            distribution.
          </p>

          <div class="app-info" id="appInfo">
            <div class="info-grid">
              <div class="info-item">
                <span class="info-label">App Name:</span>
                <span class="info-value" id="appName">-</span>
              </div>
              <div class="info-item">
                <span class="info-label">Version:</span>
                <span class="info-value" id="appVersion">-</span>
              </div>
              <div class="info-item">
                <span class="info-label">Platform:</span>
                <span class="info-value" id="appPlatform">-</span>
              </div>
              <div class="info-item">
                <span class="info-label">Architecture:</span>
                <span class="info-value" id="appArch">-</span>
              </div>
              <div class="info-item">
                <span class="info-label">Electron:</span>
                <span class="info-value" id="electronVersion">-</span>
              </div>
              <div class="info-item">
                <span class="info-label">Chrome:</span>
                <span class="info-value" id="chromeVersion">-</span>
              </div>
            </div>
          </div>

          <div class="update-status" id="updateStatus">
            <div class="status-indicator"></div>
            <span>Checking for updates...</span>
          </div>

          <div class="features">
            <h3>Features Included:</h3>
            <ul>
              <li>✅ Auto-updates configuration</li>
              <li>✅ Platform-specific builds (macOS, Windows, Linux)</li>
              <li>✅ Code signing ready</li>
              <li>✅ Native installers (DMG, NSIS, AppImage)</li>
              <li>✅ Application menu</li>
              <li>✅ Production-ready architecture</li>
            </ul>
          </div>
        </div>
      </main>

      <footer class="app-footer">
        <div class="footer-content">
          <span id="footerStatus">Ready</span>
          <button id="quitBtn" class="btn btn-text">Quit</button>
        </div>
      </footer>
    </div>

    <!-- About Modal -->
    <div id="aboutModal" class="modal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>About</h2>
          <button class="modal-close" id="closeModal">&times;</button>
        </div>
        <div class="modal-body">
          <h3 id="modalAppName">My Production App</h3>
          <p id="modalVersion">Version 1.0.0</p>
          <p>
            A production-ready Electron application template with auto-updates
            and multi-platform support.
          </p>
          <p class="modal-copyright">
            © 2024 Your Company. All rights reserved.
          </p>
        </div>
      </div>
    </div>

    <script src="app.js"></script>
  </body>
</html>
```

**src/renderer/styles.css**

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --primary-color: #667eea;
  --secondary-color: #764ba2;
  --success-color: #48bb78;
  --danger-color: #f56565;
  --text-primary: #2d3748;
  --text-secondary: #718096;
  --bg-primary: #ffffff;
  --bg-secondary: #f7fafc;
  --border-color: #e2e8f0;
  --shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen,
    Ubuntu, Cantarell, sans-serif;
  background: var(--bg-secondary);
  color: var(--text-primary);
  height: 100vh;
  overflow: hidden;
}

.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

/* Header */
.app-header {
  background: linear-gradient(
    135deg,
    var(--primary-color) 0%,
    var(--secondary-color) 100%
  );
  color: white;
  padding: 1rem 2rem;
  box-shadow: var(--shadow);
  -webkit-app-region: drag;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
}

.header-content h1 {
  font-size: 1.5rem;
  font-weight: 600;
}

.header-actions {
  -webkit-app-region: no-drag;
}

/* Main Content */
.app-main {
  flex: 1;
  overflow-y: auto;
  padding: 2rem;
}

.content-card {
  max-width: 800px;
  margin: 0 auto;
  background: var(--bg-primary);
  border-radius: 12px;
  padding: 2rem;
  box-shadow: var(--shadow);
}

.content-card h2 {
  margin-bottom: 0.5rem;
  color: var(--text-primary);
}

.content-card > p {
  color: var(--text-secondary);
  margin-bottom: 2rem;
}

/* App Info */
.app-info {
  background: var(--bg-secondary);
  border-radius: 8px;
  padding: 1.5rem;
  margin: 2rem 0;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
}

.info-label {
  font-weight: 600;
  color: var(--text-secondary);
}

.info-value {
  color: var(--text-primary);
  font-family: "Monaco", "Courier New", monospace;
  font-size: 0.9rem;
}

/* Update Status */
.update-status {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  background: var(--bg-secondary);
  border-radius: 8px;
  margin: 1.5rem 0;
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--success-color);
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

/* Features List */
.features {
  margin-top: 2rem;
}

.features h3 {
  margin-bottom: 1rem;
  color: var(--text-primary);
}

.features ul {
  list-style: none;
  padding: 0;
}

.features li {
  padding: 0.5rem 0;
  color: var(--text-secondary);
  font-size: 0.95rem;
}

/* Buttons */
.btn {
  padding: 0.6rem 1.2rem;
  border: none;
  border-radius: 6px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.btn-outline {
  background: transparent;
  color: white;
  border: 2px solid white;
}

.btn-outline:hover {
  background: white;
  color: var(--primary-color);
}

.btn-text {
  background: transparent;
  color: var(--text-secondary);
  padding: 0.4rem 0.8rem;
}

.btn-text:hover {
  color: var(--text-primary);
  transform: none;
  box-shadow: none;
}

/* Footer */
.app-footer {
  background: var(--bg-primary);
  border-top: 1px solid var(--border-color);
  padding: 0.75rem 2rem;
}

.footer-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
  font-size: 0.9rem;
  color: var(--text-secondary);
}

/* Modal */
.modal {
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1000;
  align-items: center;
  justify-content: center;
}

.modal.active {
  display: flex;
}

.modal-content {
  background: var(--bg-primary);
  border-radius: 12px;
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
  animation: modalSlideIn 0.3s ease-out;
}

@keyframes modalSlideIn {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid var(--border-color);
}

.modal-header h2 {
  margin: 0;
}

.modal-close {
  background: none;
  border: none;
  font-size: 2rem;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: background 0.2s;
}

.modal-close:hover {
  background: var(--bg-secondary);
  color: var(--text-primary);
}

.modal-body {
  padding: 1.5rem;
}

.modal-body h3 {
  margin: 0 0 0.5rem 0;
  color: var(--text-primary);
}

.modal-body p {
  margin: 0.5rem 0;
  color: var(--text-secondary);
  line-height: 1.6;
}

.modal-copyright {
  margin-top: 1.5rem !important;
  font-size: 0.85rem;
  text-align: center;
  border-top: 1px solid var(--border-color);
  padding-top: 1rem;
}
```

**src/renderer/app.js**

```javascript
// Load app info
async function loadAppInfo() {
  try {
    const info = await window.electronAPI.getAppInfo();

    document.getElementById("appName").textContent = info.name;
    document.getElementById("appVersion").textContent = info.version;
    document.getElementById("appPlatform").textContent = info.platform;
    document.getElementById("appArch").textContent = info.arch;
    document.getElementById("electronVersion").textContent = info.electron;
    document.getElementById("chromeVersion").textContent = info.chrome;

    // Update modal
    document.getElementById("modalAppName").textContent = info.name;
    document.getElementById(
      "modalVersion"
    ).textContent = `Version ${info.version}`;
  } catch (error) {
    console.error("Failed to load app info:", error);
  }
}

// Update status handler
window.electronAPI.onUpdateStatus((status) => {
  const updateStatus = document.getElementById("updateStatus");
  updateStatus.querySelector("span").textContent = status;
});

// About modal
const aboutModal = document.getElementById("aboutModal");
const aboutBtn = document.getElementById("aboutBtn");
const closeModal = document.getElementById("closeModal");

aboutBtn.addEventListener("click", () => {
  aboutModal.classList.add("active");
});

closeModal.addEventListener("click", () => {
  aboutModal.classList.remove("active");
});

aboutModal.addEventListener("click", (e) => {
  if (e.target === aboutModal) {
    aboutModal.classList.remove("active");
  }
});

window.electronAPI.onShowAbout(() => {
  aboutModal.classList.add("active");
});

// Quit button
document.getElementById("quitBtn").addEventListener("click", async () => {
  if (confirm("Are you sure you want to quit?")) {
    await window.electronAPI.quitApp();
  }
});

// Initialize
loadAppInfo();

// Footer status updates
const footerStatus = document.getElementById("footerStatus");
let statusTimeout;

function showStatus(message, duration = 3000) {
  footerStatus.textContent = message;
  clearTimeout(statusTimeout);
  statusTimeout = setTimeout(() => {
    footerStatus.textContent = "Ready";
  }, duration);
}

// Menu event handlers
window.electronAPI.onMenuNew(() => showStatus("New file created"));
window.electronAPI.onMenuOpen(() => showStatus("Open file dialog"));
window.electronAPI.onMenuSave(() => showStatus("File saved"));
```

---

### Part E: Build Configuration Files

**electron-builder.yml** (Alternative to package.json config)

```yaml
appId: com.yourcompany.myproductionapp
productName: My Production App
copyright: Copyright © 2024 Your Company

directories:
  buildResources: build
  output: dist

files:
  - src/**/*
  - assets/**/*
  - package.json

mac:
  category: public.app-category.productivity
  target:
    - target: dmg
      arch:
        - x64
        - arm64
    - target: zip
      arch:
        - x64
        - arm64
  icon: build/icon.icns
  hardenedRuntime: true
  gatekeeperAssess: false
  entitlements: build/entitlements.mac.plist
  entitlementsInherit: build/entitlements.mac.plist

dmg:
  contents:
    - x: 130
      y: 220
    - x: 410
      y: 220
      type: link
      path: /Applications
  window:
    width: 540
    height: 400

win:
  target:
    - target: nsis
      arch:
        - x64
        - ia32
    - target: portable
      arch:
        - x64
  icon: build/icon.ico

nsis:
  oneClick: false
  perMachine: false
  allowToChangeInstallationDirectory: true
  createDesktopShortcut: true
  createStartMenuShortcut: true

linux:
  target:
    - AppImage
    - deb
    - rpm
  icon: build/icon.png
  category: Utility

publish:
  provider: github
  owner: your-github-username
  repo: your-repo-name
```

**build/entitlements.mac.plist** (Required for macOS notarization)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
  <dict>
    <key>com.apple.security.cs.allow-jit</key>
    <true/>
    <key>com.apple.security.cs.allow-unsigned-executable-memory</key>
    <true/>
    <key>com.apple.security.cs.allow-dyld-environment-variables</key>
    <true/>
    <key>com.apple.security.network.client</key>
    <true/>
    <key>com.apple.security.network.server</key>
    <true/>
    <key>com.apple.security.device.audio-input</key>
    <true/>
    <key>com.apple.security.device.camera</key>
    <true/>
  </dict>
</plist>
```

---

### Part F: Creating Application Icons

You need icons in multiple formats for different platforms:

**Icon Requirements:**

- **macOS**: `.icns` file (512x512, 256x256, 128x128, 64x64, 32x32, 16x16)
- **Windows**: `.ico` file (256x256, 128x128, 64x64, 48x48, 32x32, 16x16)
- **Linux**: `.png` file (512x512)

**Creating Icons from a PNG:**

1. **Using online tools:**

   - iconverticons.com
   - cloudconvert.com
   - icoconvert.com

2. **Using command line (macOS):**

   ```bash
   # Create iconset directory
   mkdir MyIcon.iconset

   # Generate different sizes
   sips -z 16 16     icon.png --out MyIcon.iconset/icon_16x16.png
   sips -z 32 32     icon.png --out MyIcon.iconset/icon_16x16@2x.png
   sips -z 32 32     icon.png --out MyIcon.iconset/icon_32x32.png
   sips -z 64 64     icon.png --out MyIcon.iconset/icon_32x32@2x.png
   sips -z 128 128   icon.png --out MyIcon.iconset/icon_128x128.png
   sips -z 256 256   icon.png --out MyIcon.iconset/icon_128x128@2x.png
   sips -z 256 256   icon.png --out MyIcon.iconset/icon_256x256.png
   sips -z 512 512   icon.png --out MyIcon.iconset/icon_256x256@2x.png
   sips -z 512 512   icon.png --out MyIcon.iconset/icon_512x512.png
   sips -z 1024 1024 icon.png --out MyIcon.iconset/icon_512x512@2x.png

   # Convert to icns
   iconutil -c icns MyIcon.iconset
   ```

3. **Using ImageMagick:**
   ```bash
   # Windows ICO
   convert icon.png -define icon:auto-resize=256,128,64,48,32,16 icon.ico
   ```

---

### Part G: Building for Distribution

#### 1. **Prepare for Build**

```bash
# Install dependencies
npm install

# Update version number in package.json
npm version patch  # 1.0.0 -> 1.0.1
npm version minor  # 1.0.1 -> 1.1.0
npm version major  # 1.1.0 -> 2.0.0
```

#### 2. **Build Commands**

```bash
# Build for current platform
npm run build

# Build for specific platforms
npm run build:mac     # macOS
npm run build:win     # Windows
npm run build:linux   # Linux

# Build for all platforms (requires platform-specific tools)
npm run build:all
```

#### 3. **Platform-Specific Requirements**

**macOS:**

- Can build for: macOS (native), Windows (with wine), Linux
- Requires: Xcode Command Line Tools
- For signing: Apple Developer Account, certificates

**Windows:**

- Can build for: Windows (native), Linux (with Docker)
- Cannot build for macOS
- For signing: Code signing certificate

**Linux:**

- Can build for: Linux (native), Windows (with wine)
- Cannot build for macOS
- Requires: Various build tools (`rpm-build`, `fakeroot`, `dpkg`)

#### 4. **Output Files**

After building, find your distributable files in the `dist/` directory:

**macOS:**

- `My Production App-1.0.0.dmg` - Installer
- `My Production App-1.0.0-mac.zip` - Portable
- `My Production App-1.0.0-arm64-mac.zip` - Apple Silicon

**Windows:**

- `My Production App Setup 1.0.0.exe` - Installer
- `My Production App 1.0.0.exe` - Portable

**Linux:**

- `My Production App-1.0.0.AppImage` - Portable
- `my-production-app_1.0.0_amd64.deb` - Debian/Ubuntu
- `my-production-app-1.0.0.x86_64.rpm` - RedHat/Fedora

---

### Part H: Code Signing

#### **macOS Code Signing**

1. **Get Apple Developer Account** ($99/year)

2. **Create Certificates:**

   - Developer ID Application (for distribution outside Mac App Store)
   - Developer ID Installer (for pkg installers)

3. **Add to package.json:**

   ```json
   "build": {
     "mac": {
       "identity": "Developer ID Application: Your Name (TEAM_ID)",
       "hardenedRuntime": true,
       "gatekeeperAssess": false,
       "entitlements": "build/entitlements.mac.plist",
       "entitlementsInherit": "build/entitlements.mac.plist"
     }
   }
   ```

4. **Notarize (required for macOS 10.15+):**

   ```json
   "build": {
     "afterSign": "scripts/notarize.js"
   }
   ```

   **scripts/notarize.js:**

   ```javascript
   const { notarize } = require("electron-notarize");

   exports.default = async function notarizing(context) {
     const { electronPlatformName, appOutDir } = context;
     if (electronPlatformName !== "darwin") {
       return;
     }

     const appName = context.packager.appInfo.productFilename;

     return await notarize({
       appBundleId: "com.yourcompany.myproductionapp",
       appPath: `${appOutDir}/${appName}.app`,
       appleId: process.env.APPLE_ID,
       appleIdPassword: process.env.APPLE_ID_PASSWORD,
       teamId: process.env.APPLE_TEAM_ID,
     });
   };
   ```

#### **Windows Code Signing**

1. **Get Code Signing Certificate:**

   - From DigiCert, Sectigo, or similar
   - Install on Windows machine

2. **Add to package.json:**

   ```json
   "build": {
     "win": {
       "certificateFile": "path/to/certificate.pfx",
       "certificatePassword": "your-password",
       "signingHashAlgorithms": ["sha256"],
       "rfc3161TimeStampServer": "http://timestamp.digicert.com"
     }
   }
   ```

3. **Or use environment variables:**
   ```bash
   set CSC_LINK=path/to/certificate.pfx
   set CSC_KEY_PASSWORD=your-password
   npm run build:win
   ```

---

### Part I: Auto-Updates Setup

#### **Using GitHub Releases**

1. **Create GitHub repository**

2. **Generate GitHub token:**

   - Go to Settings → Developer settings → Personal access tokens
   - Create token with `repo` scope

3. **Add to package.json:**

   ```json
   "build": {
     "publish": {
       "provider": "github",
       "owner": "your-username",
       "repo": "your-repo-name",
       "releaseType": "release"
     }
   }
   ```

4. **Publish release:**

   ```bash
   # Set GitHub token
   export GH_TOKEN="your-github-token"

   # Build and publish
   npm run release
   ```

#### **Using Custom Update Server**

1. **Set up update server** (e.g., using `electron-release-server`)

2. **Configure in package.json:**
   ```json
   "build": {
     "publish": {
       "provider": "generic",
       "url": "https://your-update-server.com/releases"
     }
   }
   ```

---

### Part J: Testing the Build

**Before distributing, test:**

1. **Install the application**

   - Double-click DMG/EXE/AppImage
   - Follow installation steps
   - Verify installation location

2. **Test functionality**

   - All features work
   - Menu items functional
   - Updates check works (if configured)
   - No console errors

3. **Test on clean machine**

   - Virtual machine
   - Different OS versions
   - Various screen resolutions

4. **Test update mechanism**
   - Publish new version
   - Verify auto-update works
   - Check update download/install

---

### Part K: Distribution Checklist

- [ ] Version number updated
- [ ] Icons created for all platforms
- [ ] Code signed (macOS and Windows)
- [ ] Tested on target platforms
- [ ] Release notes written
- [ ] Documentation updated
- [ ] Website/landing page ready
- [ ] Support channels set up
- [ ] Analytics configured (if applicable)
- [ ] Crash reporting set up (if applicable)
- [ ] Privacy policy created (if collecting data)

---

### Part L: Continuous Integration

**GitHub Actions Example** (`.github/workflows/build.yml`):

```yaml
name: Build and Release

on:
  push:
    tags:
      - "v*"

jobs:
  build:
    runs-on: ${{ matrix.os }}

    strategy:
      matrix:
        os: [macos-latest, ubuntu-latest, windows-latest]

    steps:
      - name: Checkout code
        uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: "18"

      - name: Install dependencies
        run: npm install

      - name: Build app
        run: npm run build
        env:
          GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}

      - name: Upload artifacts
        uses: actions/upload-artifact@v3
        with:
          name: ${{ matrix.os }}
          path: dist/*

      - name: Release
        uses: softprops/action-gh-release@v1
        if: startsWith(github.ref, 'refs/tags/')
        with:
          files: dist/**
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

---

## Running and Building

### Development:

```bash
npm install
npm start
```

### Production Build:

```bash
# Build for your current OS
npm run build

# Build for specific OS
npm run build:mac
npm run build:win
npm run build:linux
```

### Distribute:

1. Test the built application
2. Sign the application (if certificates available)
3. Upload to distribution platform or website
4. Announce the release

---

## Key Takeaways

This project demonstrates:
✅ Production-ready app architecture
✅ Multi-platform build configuration
✅ Auto-update system
✅ Code signing preparation
✅ Native installers for all platforms
✅ Professional UI with proper styling
✅ Application menu and keyboard shortcuts
✅ Proper error handling and security
✅ CI/CD pipeline example

You now have a complete template for shipping Electron applications to users worldwide! 🚀

---

## Advanced Concepts {#advanced-concepts}

### 1. Auto-Updater

```javascript
const { autoUpdater } = require("electron-updater");

autoUpdater.on("update-available", () => {
  mainWindow.webContents.send("update-available");
});

autoUpdater.on("update-downloaded", () => {
  mainWindow.webContents.send("update-downloaded");
});

// Check for updates
autoUpdater.checkForUpdatesAndNotify();
```

### 2. Native Modules

Some Node modules need to be rebuilt for Electron:

```bash
npm install --save-dev electron-rebuild
npx electron-rebuild
```

### 3. App Packaging

```bash
npm install --save-dev electron-builder

# package.json
{
  "build": {
    "appId": "com.yourcompany.yourapp",
    "mac": {
      "category": "public.app-category.productivity"
    },
    "win": {
      "target": "nsis"
    },
    "linux": {
      "target": "AppImage"
    }
  }
}

# Build
npm run build
```

### 4. Security Best Practices

**Always:**

- Use `contextIsolation: true`
- Set `nodeIntegration: false`
- Use preload scripts for IPC
- Validate all IPC messages
- Use Content Security Policy
- Keep Electron updated

**Example CSP:**

```html
<meta
  http-equiv="Content-Security-Policy"
  content="default-src 'self'; 
               script-src 'self'; 
               style-src 'self' 'unsafe-inline';"
/>
```

### 5. Performance Tips

- Use `BrowserWindow.once('ready-to-show')` to prevent flickering
- Implement lazy loading for heavy components
- Use web workers for CPU-intensive tasks in renderer
- Optimize IPC calls (batch when possible)
- Implement proper error handling

### 6. Testing

```javascript
// Using Spectron (deprecated) or Playwright
const { _electron: electron } = require("playwright");

(async () => {
  const app = await electron.launch({ args: ["."] });
  const window = await app.firstWindow();

  // Test window
  const title = await window.title();
  console.log(title);

  await app.close();
})();
```

### 7. Native Menus

```javascript
const { Menu } = require("electron");

const template = [
  {
    label: "File",
    submenu: [
      {
        label: "New",
        accelerator: "CmdOrCtrl+N",
        click: () => {
          /* handler */
        },
      },
      { role: "quit" },
    ],
  },
  {
    label: "Edit",
    submenu: [
      { role: "undo" },
      { role: "redo" },
      { type: "separator" },
      { role: "cut" },
      { role: "copy" },
      { role: "paste" },
    ],
  },
];

const menu = Menu.buildFromTemplate(template);
Menu.setApplicationMenu(menu);
```

### 8. Global Shortcuts

```javascript
const { globalShortcut } = require("electron");

app.whenReady().then(() => {
  globalShortcut.register("CommandOrControl+Shift+K", () => {
    mainWindow.webContents.openDevTools();
  });
});

app.on("will-quit", () => {
  globalShortcut.unregisterAll();
});
```

### 9. Protocol Handlers

```javascript
const { protocol } = require("electron");

app.whenReady().then(() => {
  protocol.registerFileProtocol("myapp", (request, callback) => {
    const url = request.url.substr(8); // Remove 'myapp://'
    callback({ path: path.normalize(`${__dirname}/${url}`) });
  });
});

// Use in HTML: <img src="myapp://assets/image.png">
```

### 10. Power Management

```javascript
const { powerMonitor, powerSaveBlocker } = require("electron");

// Prevent sleep during important operations
const id = powerSaveBlocker.start("prevent-app-suspension");

// Monitor power events
powerMonitor.on("suspend", () => {
  console.log("System is going to sleep");
});

powerMonitor.on("resume", () => {
  console.log("System is resuming");
});

// Stop blocking
powerSaveBlocker.stop(id);
```

---

## Learning Path Recommendation

1. **Start with Project 1** - Understand the basics
2. **Build Project 2** - Learn IPC and file operations
3. **Try Project 3** - Work with system information and real-time updates
4. **Create Project 4** - Master file system operations
5. **Tackle Project 5** - Handle complex window management
6. **Complete Project 6** - Learn production deployment and distribution
7. **Explore Advanced Concepts** - Add professional features

## Resources

- **Official Docs**: https://www.electronjs.org/docs
- **Electron Fiddle**: Interactive playground for Electron
- **Awesome Electron**: Curated list of Electron resources
- **Security Checklist**: https://www.electronjs.org/docs/tutorial/security

## Common Pitfalls to Avoid

1. **Not using contextIsolation** - Security vulnerability
2. **Enabling nodeIntegration** - Security vulnerability
3. **Not handling window events** - Memory leaks
4. **Synchronous IPC** - Performance issues
5. **Not validating IPC data** - Security issues
6. **Forgetting platform differences** - Cross-platform bugs

---

## Next Steps

After completing these projects, consider building:

- A markdown editor with live preview
- A todo app with database integration
- A music player with playlist management
- A screenshot tool with editing capabilities
- A password manager with encryption

Good luck with your Electron journey! 🚀
