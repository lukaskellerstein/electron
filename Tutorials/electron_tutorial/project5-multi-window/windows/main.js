let currentWindowId = null;

// Update window list
function updateWindowList(windows) {
  const windowList = document.getElementById("windowList");

  if (windows.length === 0) {
    windowList.innerHTML = '<p class="empty-state">No windows open</p>';
    return;
  }

  windowList.innerHTML = windows
    .map(
      (win) => `
    <div class="window-item">
      <div class="window-info">
        <div class="window-title">${win.title}</div>
        <div class="window-meta">
          ID: ${win.id} | Type: ${win.type} |
          ${win.isVisible ? "Visible" : "Hidden"} |
          ${win.isMinimized ? "Minimized" : "Normal"}
        </div>
      </div>
      <div class="window-actions">
        <button class="btn btn-sm btn-info" onclick="focusWindow(${win.id})">
          Focus
        </button>
        ${
          win.type !== "main"
            ? `<button class="btn btn-sm btn-warning" onclick="closeWindow(${win.id})">
                Close
              </button>`
            : ""
        }
      </div>
    </div>
  `
    )
    .join("");
}

// Create windows
async function createEditor() {
  await window.electronAPI.createWindow({
    type: "editor",
    title: "Editor Window",
    htmlFile: "windows/editor.html",
    width: 800,
    height: 600,
  });
}

async function createSettings() {
  await window.electronAPI.createWindow({
    type: "settings",
    title: "Settings",
    htmlFile: "windows/settings.html",
    width: 600,
    height: 500,
    singleInstance: true,
  });
}

async function createModal() {
  await window.electronAPI.createWindow({
    type: "modal",
    title: "Modal Dialog",
    htmlFile: "windows/settings.html",
    width: 400,
    height: 300,
    modal: true,
  });
}

async function createDashboard() {
  await window.electronAPI.createWindow({
    type: "dashboard",
    title: "Dashboard",
    htmlFile: "windows/editor.html",
    width: 1000,
    height: 700,
  });
}

// Window actions
async function focusWindow(windowId) {
  await window.electronAPI.focusWindow(windowId);
}

async function closeWindow(windowId) {
  await window.electronAPI.closeWindow(windowId);
}

// Broadcast message
async function broadcastMessage() {
  const input = document.getElementById("messageInput");
  const message = input.value.trim();

  if (!message) return;

  await window.electronAPI.broadcast("message", {
    from: "Main Window",
    content: message,
    timestamp: new Date().toLocaleTimeString(),
  });

  input.value = "";
}

// Display received message
function displayMessage(data) {
  const container = document.getElementById("messagesReceived");

  if (container.querySelector(".empty-state")) {
    container.innerHTML = "";
  }

  const messageEl = document.createElement("div");
  messageEl.className = "message";
  messageEl.innerHTML = `
    <div class="message-content">${data.content}</div>
    <div class="message-meta">From: ${data.from} at ${data.timestamp}</div>
  `;

  container.insertBefore(messageEl, container.firstChild);
}

// Initialize
async function init() {
  // Get window list
  const windows = await window.electronAPI.getWindowList();
  updateWindowList(windows);

  // Event listeners
  document.getElementById("createEditorBtn").addEventListener("click", createEditor);
  document.getElementById("createSettingsBtn").addEventListener("click", createSettings);
  document.getElementById("createModalBtn").addEventListener("click", createModal);
  document.getElementById("createDashboardBtn").addEventListener("click", createDashboard);
  document.getElementById("broadcastBtn").addEventListener("click", broadcastMessage);

  // Listen for window updates
  window.electronAPI.onWindowListUpdate((windows) => {
    updateWindowList(windows);
  });

  // Listen for messages
  window.electronAPI.onMessage((data) => {
    displayMessage(data);
  });

  // Get window ID
  window.electronAPI.onWindowId((id) => {
    currentWindowId = id;
  });
}

init();
