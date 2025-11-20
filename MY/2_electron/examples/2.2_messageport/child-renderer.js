// State
let myWindowId = null;
let messageLog = [];
let stats = {
  directReceived: 0,
  relayReceived: 0
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  myWindowId = window.electronAPI.getWindowId();
  document.getElementById('windowId').textContent = `Window ID: ${myWindowId}`;
  setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
  // Window ID assigned
  window.electronAPI.onWindowIdAssigned(({ windowId }) => {
    myWindowId = windowId;
    document.getElementById('windowId').textContent = `Window ID: ${windowId}`;
  });

  // Direct channel ready (MessagePort)
  window.electronAPI.onDirectChannelReady((event) => {
    if (event.type === 'connected') {
      logMessage(`✅ MessagePort connection established with ${event.peerId}`);
    } else if (event.type === 'message') {
      stats.directReceived++;

      // Only log non-performance-test messages to avoid UI lag
      if (event.data.type !== 'perf-test') {
        logMessage(`[MessagePort] From ${event.peerId}: ${JSON.stringify(event.data)}`);
      }

      updateStats();
    }
  });

  // Relay messages
  window.electronAPI.onMessageViaRelay(({ senderId, message }) => {
    stats.relayReceived++;

    // Only log non-performance-test messages
    if (message.type !== 'perf-test') {
      logMessage(`[Relay] From ${senderId}: ${JSON.stringify(message)}`);
    }

    updateStats();
  });
}

// Log message
function logMessage(message) {
  const entry = {
    message,
    timestamp: new Date().toLocaleTimeString()
  };

  messageLog.unshift(entry);
  if (messageLog.length > 100) messageLog = messageLog.slice(0, 100);

  renderLog();
}

// Render message log
function renderLog() {
  const container = document.getElementById('messageLog');

  if (messageLog.length === 0) {
    container.innerHTML = '<div class="empty-state">No messages received yet</div>';
    return;
  }

  container.innerHTML = messageLog.map(entry => `
    <div class="log-entry">
      <div class="log-header">
        <span class="log-timestamp">${entry.timestamp}</span>
      </div>
      <div class="log-content">${entry.message}</div>
    </div>
  `).join('');
}

// Update statistics
function updateStats() {
  document.getElementById('directReceived').textContent = stats.directReceived;
  document.getElementById('relayReceived').textContent = stats.relayReceived;
}
