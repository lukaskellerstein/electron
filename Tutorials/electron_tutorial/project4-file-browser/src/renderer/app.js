let currentPath = "";
let currentFiles = [];
let selectedFile = null;
let navigationHistory = [];
let historyIndex = -1;

// Format file size
function formatFileSize(bytes) {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i];
}

// Format date
function formatDate(date) {
  return new Date(date).toLocaleString();
}

// Update breadcrumb
function updateBreadcrumb(path) {
  const breadcrumb = document.getElementById("breadcrumb");
  const parts = path.split("/").filter(Boolean);

  breadcrumb.innerHTML = parts
    .map((part, index) => {
      const partPath = "/" + parts.slice(0, index + 1).join("/");
      return `
        <span class="breadcrumb-item" data-path="${partPath}">${part}</span>
        ${index < parts.length - 1 ? '<span class="breadcrumb-separator">/</span>' : ""}
      `;
    })
    .join("");

  // Add click handlers to breadcrumb items
  breadcrumb.querySelectorAll(".breadcrumb-item").forEach((item) => {
    item.addEventListener("click", () => {
      loadDirectory(item.dataset.path);
    });
  });
}

// Load directory
async function loadDirectory(dirPath) {
  const fileList = document.getElementById("fileList");
  const statusText = document.getElementById("statusText");

  fileList.innerHTML = '<div class="loading">Loading...</div>';
  statusText.textContent = "Loading...";

  const result = await window.electronAPI.readDirectory(dirPath);

  if (!result.success) {
    fileList.innerHTML = `<div class="loading">Error: ${result.error}</div>`;
    statusText.textContent = "Error loading directory";
    return;
  }

  currentPath = result.currentPath;
  currentFiles = result.files;

  // Add to history
  if (historyIndex === -1 || navigationHistory[historyIndex] !== currentPath) {
    navigationHistory = navigationHistory.slice(0, historyIndex + 1);
    navigationHistory.push(currentPath);
    historyIndex = navigationHistory.length - 1;
  }

  updateBreadcrumb(currentPath);
  renderFiles(currentFiles);
  updateStatus();

  // Update back button state
  document.getElementById("backBtn").disabled = historyIndex <= 0;
}

// Render files
function renderFiles(files) {
  const fileList = document.getElementById("fileList");

  if (files.length === 0) {
    fileList.innerHTML = '<div class="loading">Empty directory</div>';
    return;
  }

  // Sort: directories first, then by name
  const sorted = [...files].sort((a, b) => {
    if (a.isDirectory !== b.isDirectory) {
      return a.isDirectory ? -1 : 1;
    }
    return a.name.localeCompare(b.name);
  });

  fileList.innerHTML = sorted
    .map(
      (file) => `
    <div class="file-item" data-path="${file.path}" data-is-dir="${file.isDirectory}">
      <div class="file-icon">${file.icon}</div>
      <div class="file-name">${file.name}</div>
      ${!file.isDirectory ? `<div class="file-size">${formatFileSize(file.size)}</div>` : ""}
    </div>
  `
    )
    .join("");

  // Add click handlers
  fileList.querySelectorAll(".file-item").forEach((item) => {
    item.addEventListener("click", (e) => {
      handleFileClick(item, e);
    });

    item.addEventListener("dblclick", () => {
      handleFileDoubleClick(item);
    });

    item.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      handleContextMenu(item, e);
    });
  });
}

// Handle file click
function handleFileClick(item, e) {
  // Remove previous selection
  document.querySelectorAll(".file-item.selected").forEach((el) => {
    el.classList.remove("selected");
  });

  item.classList.add("selected");
  selectedFile = {
    path: item.dataset.path,
    isDirectory: item.dataset.isDir === "true",
  };
}

// Handle file double click
async function handleFileDoubleClick(item) {
  const isDir = item.dataset.isDir === "true";

  if (isDir) {
    loadDirectory(item.dataset.path);
  } else {
    await window.electronAPI.openFile(item.dataset.path);
  }
}

// Handle context menu
function handleContextMenu(item, e) {
  selectedFile = {
    path: item.dataset.path,
    isDirectory: item.dataset.isDir === "true",
  };

  const contextMenu = document.getElementById("contextMenu");
  contextMenu.style.left = e.pageX + "px";
  contextMenu.style.top = e.pageY + "px";
  contextMenu.classList.add("active");

  // Remove previous selection
  document.querySelectorAll(".file-item.selected").forEach((el) => {
    el.classList.remove("selected");
  });
  item.classList.add("selected");
}

// Update status
function updateStatus() {
  const itemCount = document.getElementById("itemCount");
  const statusText = document.getElementById("statusText");

  itemCount.textContent = `${currentFiles.length} item${currentFiles.length !== 1 ? "s" : ""}`;
  statusText.textContent = currentPath;
}

// Search files
function searchFiles(query) {
  if (!query) {
    renderFiles(currentFiles);
    return;
  }

  const filtered = currentFiles.filter((file) =>
    file.name.toLowerCase().includes(query.toLowerCase())
  );
  renderFiles(filtered);
}

// Initialize
async function init() {
  const homeDir = await window.electronAPI.getHomeDir();
  loadDirectory(homeDir);

  // Back button
  document.getElementById("backBtn").addEventListener("click", () => {
    if (historyIndex > 0) {
      historyIndex--;
      loadDirectory(navigationHistory[historyIndex]);
    }
  });

  // Up button
  document.getElementById("upBtn").addEventListener("click", () => {
    const parent = currentPath.split("/").slice(0, -1).join("/") || "/";
    loadDirectory(parent);
  });

  // Home button
  document.getElementById("homeBtn").addEventListener("click", async () => {
    const homeDir = await window.electronAPI.getHomeDir();
    loadDirectory(homeDir);
  });

  // New folder button
  document.getElementById("newFolderBtn").addEventListener("click", async () => {
    const folderName = prompt("Enter folder name:");
    if (folderName) {
      const folderPath = currentPath + "/" + folderName;
      const result = await window.electronAPI.createFolder(folderPath);
      if (result.success) {
        loadDirectory(currentPath);
      } else {
        alert("Failed to create folder: " + result.error);
      }
    }
  });

  // Search input
  document.getElementById("searchInput").addEventListener("input", (e) => {
    searchFiles(e.target.value);
  });

  // Context menu actions
  document.querySelectorAll(".context-menu-item").forEach((item) => {
    item.addEventListener("click", async () => {
      const action = item.dataset.action;
      const contextMenu = document.getElementById("contextMenu");
      contextMenu.classList.remove("active");

      if (!selectedFile) return;

      switch (action) {
        case "open":
          if (selectedFile.isDirectory) {
            loadDirectory(selectedFile.path);
          } else {
            await window.electronAPI.openFile(selectedFile.path);
          }
          break;

        case "open-in-explorer":
          await window.electronAPI.openInExplorer(selectedFile.path);
          break;

        case "delete":
          if (confirm("Move to trash?")) {
            const result = await window.electronAPI.deleteFile(selectedFile.path);
            if (result.success) {
              loadDirectory(currentPath);
            } else {
              alert("Failed to delete: " + result.error);
            }
          }
          break;

        case "rename":
          const newName = prompt("Enter new name:", selectedFile.path.split("/").pop());
          if (newName) {
            const newPath =
              selectedFile.path.split("/").slice(0, -1).join("/") + "/" + newName;
            const result = await window.electronAPI.renameItem(
              selectedFile.path,
              newPath
            );
            if (result.success) {
              loadDirectory(currentPath);
            } else {
              alert("Failed to rename: " + result.error);
            }
          }
          break;

        case "properties":
          showProperties(selectedFile.path);
          break;
      }
    });
  });

  // Close context menu when clicking elsewhere
  document.addEventListener("click", () => {
    document.getElementById("contextMenu").classList.remove("active");
  });

  // Properties modal
  document.getElementById("closePropertiesModal").addEventListener("click", () => {
    document.getElementById("propertiesModal").classList.remove("active");
  });
}

// Show properties
async function showProperties(filePath) {
  const result = await window.electronAPI.getFileStats(filePath);
  const modal = document.getElementById("propertiesModal");
  const content = document.getElementById("propertiesContent");

  if (!result.success) {
    content.innerHTML = `<p>Error: ${result.error}</p>`;
  } else {
    const fileName = filePath.split("/").pop();
    content.innerHTML = `
      <div class="property-item">
        <span class="property-label">Name:</span>
        <span class="property-value">${fileName}</span>
      </div>
      <div class="property-item">
        <span class="property-label">Type:</span>
        <span class="property-value">${result.stats.isDirectory ? "Folder" : "File"}</span>
      </div>
      <div class="property-item">
        <span class="property-label">Size:</span>
        <span class="property-value">${formatFileSize(result.stats.size)}</span>
      </div>
      <div class="property-item">
        <span class="property-label">Created:</span>
        <span class="property-value">${formatDate(result.stats.created)}</span>
      </div>
      <div class="property-item">
        <span class="property-label">Modified:</span>
        <span class="property-value">${formatDate(result.stats.modified)}</span>
      </div>
      <div class="property-item">
        <span class="property-label">Path:</span>
        <span class="property-value">${filePath}</span>
      </div>
    `;
  }

  modal.classList.add("active");
}

// Start app
init();
