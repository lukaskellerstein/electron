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
