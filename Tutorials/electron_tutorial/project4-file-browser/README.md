# Project 4: File Browser

## Overview
A comprehensive file browser with navigation, file operations, and context menus.

## Key Concepts
- File system navigation
- Context menus (right-click)
- File operations (copy, move, delete, rename)
- Shell integration (open in Finder/Explorer)
- Path validation and security
- Breadcrumb navigation

## Installation

```bash
npm install
```

## Running the App

```bash
npm start
```

## Features
- Browse home directory and subdirectories
- Breadcrumb navigation
- Back/Forward navigation
- Create new folders
- File search/filter
- Context menu operations:
  - Open file in default application
  - Show in file explorer
  - Rename files/folders
  - Delete (move to trash)
  - View properties
- File icons based on extension
- Grid layout view
- Safe path validation (prevents directory traversal)

## Project Structure
```
file-browser/
├── package.json
└── src/
    ├── main/
    │   └── main.js       # IPC handlers and file operations
    ├── preload.js        # IPC bridge
    └── renderer/
        ├── index.html    # UI structure
        ├── styles.css    # Styling
        └── app.js        # File browser logic
```

## Security Features
- Path validation to prevent unauthorized access
- Only allows access to home directory and subdirectories
- Uses `shell.trashItem()` instead of permanent deletion
- Validates all paths before operations
