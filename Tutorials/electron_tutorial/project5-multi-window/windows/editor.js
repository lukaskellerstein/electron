let currentWindowId = null;

// Update character count
function updateCharCount() {
  const editor = document.getElementById("editor");
  const charCount = document.getElementById("charCount");
  charCount.textContent = `${editor.value.length} characters`;
}

// Send content to main window
async function sendContent() {
  const editor = document.getElementById("editor");
  const content = editor.value;

  // We need to send to window ID 1 (main window)
  await window.electronAPI.sendToWindow(1, "message", {
    from: `Editor Window (ID: ${currentWindowId})`,
    content: content || "(empty content)",
    timestamp: new Date().toLocaleTimeString(),
  });

  alert("Content sent to main window!");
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
  const editor = document.getElementById("editor");
  editor.addEventListener("input", updateCharCount);

  document.getElementById("sendContentBtn").addEventListener("click", sendContent);

  // Listen for messages
  window.electronAPI.onMessage((data) => {
    displayMessage(data);
  });

  // Get window ID
  window.electronAPI.onWindowId((id) => {
    currentWindowId = id;
    document.getElementById("windowIdDisplay").textContent = `Window ID: ${id}`;
  });
}

init();
