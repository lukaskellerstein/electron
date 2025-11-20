# Quick Start Guide

## 🎯 Get Started in 3 Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Choose Your Example

#### Static HTML Examples (No Build Required)
Just open these files directly in your browser:

- **Example 0 - Communication Basics**: `0-basics.html` ⭐ **Start here!**
- **Example 1 - Window postMessage**: `1-postmessage-parent.html`
- **Example 3 - Web Workers**: `3-web-workers.html`

#### React Applications (Requires Running Dev Server)

**Example 2 - React Communication Hub**
```bash
npm run dev:react
```
Then open: http://localhost:3001

**Example 4 - React + Web Workers**
```bash
npm run dev:react-workers
```
Then open: http://localhost:3002

**Example 5 - Progressive Web App (PWA)**
```bash
npm run dev:pwa
```
Then open: http://localhost:3003

### 3. Explore!

Open `index.html` in your browser for an overview of all examples.

## 📁 Project Structure

```
web_tutorial/
├── index.html                     # 👈 START HERE - Overview page
│
├── 0-basics.html                  # Example 0 (Static) ⭐ LEARN BASICS FIRST
│
├── 1-postmessage-parent.html      # Example 1 (Static)
├── 1-postmessage-child.html       # Example 1 iframe
│
├── 3-web-workers.html             # Example 3 (Static)
│
├── 2-react-communication/         # Example 2 (React)
│   ├── src/
│   │   ├── components/            # React components
│   │   ├── contexts/              # Context API
│   │   └── utils/                 # Event Bus
│   └── vite.config.js
│
├── 4-react-workers/               # Example 4 (React + Workers)
│   ├── src/
│   │   └── hooks/                 # useWebWorker hook
│   └── public/
│       └── worker.js              # Web Worker
│
└── 5-service-worker/              # Example 5 (PWA)
    ├── src/
    └── public/
        ├── service-worker.js      # Service Worker
        ├── offline.html           # Offline page
        └── manifest.json          # PWA manifest
```

## 🎓 Learning Path

1. **Start with Example 0** ⭐ - Learn the fundamentals (events, callbacks, promises)
2. **Try Example 1** - Learn postMessage basics
3. **Understand Example 3** - Web Workers for parallel processing
4. **Explore Example 2** - React communication patterns
5. **Build with Example 4** - Combine React + Workers
6. **Master Example 5** - Create a PWA

## 🔧 Common Commands

```bash
# Install dependencies
npm install

# Run React Communication Hub
npm run dev:react

# Run React + Workers Dashboard
npm run dev:react-workers

# Run Progressive Web App
npm run dev:pwa

# Build for production (any React app)
npm run build:react
npm run build:react-workers
npm run build:pwa
```

## 🐛 Troubleshooting

### Port Already in Use
If you see "Port 3001 is already in use", either:
- Stop the other application using that port
- Or the dev server is already running - just visit the URL

### Service Worker Not Working
- Use Chrome/Edge DevTools → Application → Service Workers
- Ensure you're on localhost or HTTPS
- Clear cache and hard reload (Ctrl+Shift+R)

### React App Not Starting
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## 📚 What You'll Learn

✅ **Communication Basics** - Events, callbacks, promises, async/await
✅ **Window postMessage API** - Cross-origin communication
✅ **React Context API** - Global state management
✅ **Custom Event Bus** - Decoupled component communication
✅ **Web Workers** - Parallel processing without blocking UI
✅ **Service Workers** - Offline support and caching
✅ **PWA Development** - Progressive Web Apps

## 🎯 Next Steps

After completing all examples:
- Combine multiple patterns in one app
- Add your own communication features
- Build a real-world project using these patterns

## 💡 Tips

- **Open DevTools** - Check Console and Network tabs
- **Read the Code** - All examples are heavily commented
- **Experiment** - Modify parameters and see what happens
- **Check README.md** - For detailed documentation

---

**Ready to start? Open `index.html` in your browser! 🚀**
