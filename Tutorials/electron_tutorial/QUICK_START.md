# Quick Start Guide

## Get Started in 5 Minutes!

### Prerequisites
Ensure you have these installed:
```bash
node --version  # Should be v16 or higher
npm --version   # Should be v7 or higher
```

### Project 1: Hello World (Simplest Start)

```bash
cd project1-hello-world
npm install
npm start
```

You'll see a beautiful gradient window showing your system information!

### Project 2: Note Taker (Most Practical)

```bash
cd project2-note-taker
npm install
npm start
```

Start taking notes immediately! Try:
- Type some text
- Save it (Cmd/Ctrl+S or click Save button)
- Create a new note (Cmd/Ctrl+N)
- Load your saved note

### Project 3: System Monitor (Most Visual)

```bash
cd project3-system-monitor
npm install
npm start
```

Watch your system metrics in real-time with beautiful charts!

### Project 4: File Browser (Most Interactive)

```bash
cd project4-file-browser
npm install
npm start
```

Browse your files with:
- Right-click for context menu
- Double-click to open files
- Search for files
- Create new folders

### Project 5: Multi-Window Manager (Most Complex)

```bash
cd project5-multi-window
npm install
npm start
```

Experiment with:
- Creating multiple windows
- Sending messages between windows
- Modal dialogs
- Window management

### Project 6: Production App (Ready to Ship)

```bash
cd project6-production-app
npm install
npm start           # Run in development
npm run build       # Build for production
```

## What to Try First?

**Just want to see Electron work?** → Start with Project 1

**Want to build something useful?** → Start with Project 2

**Like visual/real-time apps?** → Start with Project 3

**Need file management?** → Start with Project 4

**Building complex apps?** → Start with Project 5

**Ready to ship an app?** → Start with Project 6

## Common Issues

### "Cannot find module 'electron'"
**Solution**: Run `npm install` in the project directory

### "Port already in use"
**Solution**: Close any running Electron instances and try again

### Window doesn't appear
**Solution**: Check the console for errors, verify all files are present

### Permission errors
**Solution**: Make sure you're not trying to access system-protected directories

## Development Tips

### Hot Reload
To reload the app after changes:
- Press `Cmd+R` (macOS) or `Ctrl+R` (Windows/Linux)
- Or close and run `npm start` again

### DevTools
Uncomment this line in main.js to open DevTools automatically:
```javascript
mainWindow.webContents.openDevTools();
```

### Debugging
Run with logging enabled:
```bash
npm run dev
```

## Next Steps

1. **Run each project** to see what it does
2. **Read the code** starting with main.js
3. **Modify something** to see how it works
4. **Break something** to learn how to fix it
5. **Build your own** using concepts learned

## Getting Help

- Check project-specific README.md files
- Look at code comments
- Review IMPLEMENTATION_SUMMARY.md
- Consult official Electron docs

## Project Comparison

| Project | Difficulty | Time | Best For |
|---------|-----------|------|----------|
| 1. Hello World | ⭐ | 5 min | Understanding basics |
| 2. Note Taker | ⭐⭐ | 30 min | Learning IPC |
| 3. System Monitor | ⭐⭐⭐ | 30 min | Real-time data |
| 4. File Browser | ⭐⭐⭐⭐ | 45 min | Complex UI |
| 5. Multi-Window | ⭐⭐⭐⭐ | 45 min | Advanced patterns |
| 6. Production | ⭐⭐⭐⭐⭐ | 1 hour | Deployment |

## Happy Coding! 🚀

Pick a project and dive in. The best way to learn is by doing!
