# Project 2: Note Taking App

## Overview
A note-taking application demonstrating IPC communication and file system operations.

## Key Concepts
- IPC communication (ipcMain/ipcRenderer)
- File system operations (fs module)
- Dialog boxes (save/open)
- Application menus
- State management

## Installation

```bash
npm install
```

## Running the App

```bash
npm start
```

## Features
- Create new notes
- Save notes to file system
- Load notes from file system
- Character and word count
- Keyboard shortcuts (Cmd/Ctrl+N, Cmd/Ctrl+S)
- Visual feedback for save status

## Project Structure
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
