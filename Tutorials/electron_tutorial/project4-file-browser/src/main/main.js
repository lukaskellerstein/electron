const { app, BrowserWindow, ipcMain, shell, dialog } = require("electron");
const path = require("path");
const fs = require("fs").promises;
const os = require("os");

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "../preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, "../renderer/index.html"));
}

// Validate path to prevent directory traversal
function isPathSafe(requestedPath) {
  const homeDir = os.homedir();
  const normalizedPath = path.normalize(requestedPath);
  const resolvedPath = path.resolve(normalizedPath);

  // Only allow access to home directory and its subdirectories
  return resolvedPath.startsWith(homeDir);
}

// Get file icon based on extension
function getFileIcon(fileName, isDirectory) {
  if (isDirectory) return "📁";

  const ext = path.extname(fileName).toLowerCase();
  const iconMap = {
    ".txt": "📄",
    ".md": "📝",
    ".js": "📜",
    ".json": "📋",
    ".html": "🌐",
    ".css": "🎨",
    ".jpg": "🖼️",
    ".jpeg": "🖼️",
    ".png": "🖼️",
    ".gif": "🖼️",
    ".pdf": "📕",
    ".zip": "📦",
    ".mp3": "🎵",
    ".mp4": "🎬",
    ".doc": "📘",
    ".docx": "📘",
    ".xls": "📗",
    ".xlsx": "📗",
  };

  return iconMap[ext] || "📄";
}

// Read directory
ipcMain.handle("read-directory", async (event, dirPath) => {
  try {
    // Use home directory if no path provided
    const targetPath = dirPath || os.homedir();

    if (!isPathSafe(targetPath)) {
      return { success: false, error: "Access denied" };
    }

    const files = await fs.readdir(targetPath, { withFileTypes: true });

    const fileList = await Promise.all(
      files.map(async (file) => {
        const fullPath = path.join(targetPath, file.name);

        try {
          const stats = await fs.stat(fullPath);

          return {
            name: file.name,
            path: fullPath,
            isDirectory: file.isDirectory(),
            size: stats.size,
            modified: stats.mtime,
            created: stats.birthtime,
            icon: getFileIcon(file.name, file.isDirectory()),
          };
        } catch (error) {
          // If we can't stat the file, return basic info
          return {
            name: file.name,
            path: fullPath,
            isDirectory: file.isDirectory(),
            size: 0,
            modified: new Date(),
            created: new Date(),
            icon: getFileIcon(file.name, file.isDirectory()),
            error: "Cannot access",
          };
        }
      })
    );

    return { success: true, files: fileList, currentPath: targetPath };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Get home directory
ipcMain.handle("get-home-dir", () => {
  return os.homedir();
});

// Open file in default application
ipcMain.handle("open-file", async (event, filePath) => {
  try {
    if (!isPathSafe(filePath)) {
      return { success: false, error: "Access denied" };
    }

    await shell.openPath(filePath);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Show item in file explorer
ipcMain.handle("open-in-explorer", async (event, filePath) => {
  try {
    if (!isPathSafe(filePath)) {
      return { success: false, error: "Access denied" };
    }

    shell.showItemInFolder(filePath);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Delete file (move to trash)
ipcMain.handle("delete-file", async (event, filePath) => {
  try {
    if (!isPathSafe(filePath)) {
      return { success: false, error: "Access denied" };
    }

    await shell.trashItem(filePath);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Copy file
ipcMain.handle("copy-file", async (event, { sourcePath, destPath }) => {
  try {
    if (!isPathSafe(sourcePath) || !isPathSafe(destPath)) {
      return { success: false, error: "Access denied" };
    }

    await fs.copyFile(sourcePath, destPath);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Create folder
ipcMain.handle("create-folder", async (event, folderPath) => {
  try {
    if (!isPathSafe(folderPath)) {
      return { success: false, error: "Access denied" };
    }

    await fs.mkdir(folderPath, { recursive: true });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Rename file/folder
ipcMain.handle("rename-item", async (event, { oldPath, newPath }) => {
  try {
    if (!isPathSafe(oldPath) || !isPathSafe(newPath)) {
      return { success: false, error: "Access denied" };
    }

    await fs.rename(oldPath, newPath);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Get file stats
ipcMain.handle("get-file-stats", async (event, filePath) => {
  try {
    if (!isPathSafe(filePath)) {
      return { success: false, error: "Access denied" };
    }

    const stats = await fs.stat(filePath);
    return {
      success: true,
      stats: {
        size: stats.size,
        created: stats.birthtime,
        modified: stats.mtime,
        accessed: stats.atime,
        isDirectory: stats.isDirectory(),
        isFile: stats.isFile(),
      },
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
