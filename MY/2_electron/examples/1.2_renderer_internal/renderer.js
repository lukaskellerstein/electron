// Event Statistics
let stats = {
  totalEvents: 0,
  profileUpdates: 0,
  todosAdded: 0,
  settingsChanges: 0
};

// Log array to store events
let eventLog = [];

// Initialize event listeners when the page loads
document.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
  logMessage('App initialized', 'Event bus is ready for communication');
});

// Setup all event listeners
function setupEventListeners() {
  // Listen for profile updates
  window.eventBus.on('profile-updated', (data) => {
    logEvent('profile-updated', data);
    stats.profileUpdates++;
    updateStats();

    // Simulate component B reacting to profile update
    console.log('Component B received profile update:', data);
  });

  // Listen for todo additions
  window.eventBus.on('todo-added', (data) => {
    logEvent('todo-added', data);
    stats.todosAdded++;
    updateStats();

    // Simulate component C reacting to todo
    console.log('Component C received new todo:', data);
  });

  // Listen for theme changes
  window.eventBus.on('theme-changed', (data) => {
    logEvent('theme-changed', data);
    stats.settingsChanges++;
    updateStats();

    // Simulate applying theme
    console.log('Applying theme:', data.theme);
  });

  // Listen for language changes
  window.eventBus.on('language-changed', (data) => {
    logEvent('language-changed', data);
    stats.settingsChanges++;
    updateStats();

    // Simulate applying language
    console.log('Applying language:', data.language);
  });

  // Listen for settings broadcast
  window.eventBus.on('settings-broadcast', (data) => {
    logEvent('settings-broadcast', data);
    stats.settingsChanges++;
    updateStats();

    // All components receive settings
    console.log('All components received settings broadcast:', data);
  });
}

// Component A: Update Profile
function updateProfile() {
  const username = document.getElementById('username').value;
  const email = document.getElementById('email').value;

  const profileData = {
    username,
    email,
    timestamp: Date.now()
  };

  // Emit profile update event
  window.eventBus.emit('profile-updated', profileData);
}

// Component B: Add Todo
function addTodo() {
  const text = document.getElementById('todoText').value;
  const priority = document.getElementById('todoPriority').value;

  if (!text.trim()) {
    alert('Please enter todo text');
    return;
  }

  const todoData = {
    id: Date.now(),
    text,
    priority,
    completed: false,
    createdAt: new Date().toISOString()
  };

  // Emit todo added event
  window.eventBus.emit('todo-added', todoData);

  // Clear input
  document.getElementById('todoText').value = '';
}

// Component C: Change Theme
function changeTheme() {
  const theme = document.getElementById('theme').value;

  const themeData = {
    theme,
    timestamp: Date.now()
  };

  // Emit theme changed event
  window.eventBus.emit('theme-changed', themeData);
}

// Component C: Change Language
function changeLanguage() {
  const language = document.getElementById('language').value;

  const languageData = {
    language,
    timestamp: Date.now()
  };

  // Emit language changed event
  window.eventBus.emit('language-changed', languageData);
}

// Component C: Broadcast Settings
function broadcastSettings() {
  const theme = document.getElementById('theme').value;
  const language = document.getElementById('language').value;

  const settingsData = {
    theme,
    language,
    timestamp: Date.now(),
    broadcast: true
  };

  // Emit settings broadcast event
  window.eventBus.emit('settings-broadcast', settingsData);
}

// Log an event
function logEvent(eventName, data) {
  stats.totalEvents++;

  const entry = {
    timestamp: new Date().toLocaleTimeString(),
    eventName,
    data
  };

  eventLog.unshift(entry); // Add to beginning

  // Keep only last 50 events
  if (eventLog.length > 50) {
    eventLog = eventLog.slice(0, 50);
  }

  renderLog();
}

// Log a message (non-event)
function logMessage(title, message) {
  const entry = {
    timestamp: new Date().toLocaleTimeString(),
    eventName: title,
    data: { message }
  };

  eventLog.unshift(entry);
  renderLog();
}

// Render the event log
function renderLog() {
  const logContainer = document.getElementById('logEntries');

  if (eventLog.length === 0) {
    logContainer.innerHTML = '<div class="empty-log">No events logged yet. Try interacting with the components above!</div>';
    return;
  }

  logContainer.innerHTML = eventLog.map(entry => `
    <div class="log-entry">
      <span class="timestamp">${entry.timestamp}</span>
      <span class="event-name">${entry.eventName}</span>
      <span class="event-data">${JSON.stringify(entry.data)}</span>
    </div>
  `).join('');
}

// Update statistics display
function updateStats() {
  document.getElementById('totalEvents').textContent = stats.totalEvents;
  document.getElementById('profileUpdates').textContent = stats.profileUpdates;
  document.getElementById('todosAdded').textContent = stats.todosAdded;
  document.getElementById('settingsChanges').textContent = stats.settingsChanges;
}

// Clear log
function clearLog() {
  eventLog = [];
  renderLog();
}

// Show listener statistics
function showListenerStats() {
  const events = ['profile-updated', 'todo-added', 'theme-changed', 'language-changed', 'settings-broadcast'];

  const listenerStats = events.map(event => {
    const count = window.eventBus.listenerCount(event);
    return `${event}: ${count} listener(s)`;
  }).join('\n');

  alert(`Listener Statistics:\n\n${listenerStats}`);
}
