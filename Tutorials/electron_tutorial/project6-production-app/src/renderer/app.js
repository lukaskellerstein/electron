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
