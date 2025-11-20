let currentWindowId = null;

// Apply settings
async function applySettings() {
  const theme = document.querySelector('input[name="theme"]:checked').value;
  const notifications = document.getElementById("enableNotifications").checked;
  const startMinimized = document.getElementById("startMinimized").checked;

  const settings = {
    theme,
    notifications,
    startMinimized,
  };

  // Broadcast settings to all windows
  await window.electronAPI.broadcast("message", {
    from: "Settings Window",
    content: `Settings updated: ${JSON.stringify(settings, null, 2)}`,
    timestamp: new Date().toLocaleTimeString(),
  });

  alert("Settings applied and broadcasted to all windows!");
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
function init() {
  document.getElementById("applyBtn").addEventListener("click", applySettings);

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
