# Example 0: Communication Basics

## 🎓 Overview

This is a comprehensive interactive tutorial that teaches the fundamental concepts of web communication. **Start here before diving into advanced patterns!**

## 📚 What's Inside

### 1. Event Listeners (Foundation)
Learn how user interactions work:
- **Click Events** - Button clicks with counters
- **Input Events** - Real-time text input tracking
- **Keyboard Events** - Capture key presses with modifiers

```javascript
element.addEventListener('click', function(event) {
    console.log('Clicked!', event);
});
```

### 2. Callback Functions
Understand functions as first-class citizens:
- **Basic Callbacks** - Pass functions as arguments
- **Callbacks with Data** - Processing and transforming data
- **Callback Hell** - See the problem that Promises solve

```javascript
function fetchData(callback) {
    setTimeout(() => {
        callback({ data: 'result' });
    }, 1000);
}
```

### 3. Promises
Modern async handling:
- **Basic Promise** - Create and resolve promises
- **Promise Chaining** - Chain multiple operations
- **Promise.all** - Run operations in parallel

```javascript
const promise = new Promise((resolve, reject) => {
    setTimeout(() => resolve('Success!'), 1000);
});

promise
    .then(result => console.log(result))
    .catch(error => console.error(error));
```

### 4. Async/Await
Clean async syntax:
- **Basic Async** - Modern promise syntax
- **Sequential vs Parallel** - Performance comparison with timer
- **Error Handling** - Try/catch with async functions

```javascript
async function fetchData() {
    try {
        const result = await someAsyncOperation();
        console.log(result);
    } catch (error) {
        console.error(error);
    }
}
```

### 5. Custom Events
Create your own events:
- **Dispatch Custom Events** - Create and fire events
- **Events with Data** - Pass data through events
- **Multiple Listeners** - Multiple handlers for same event

```javascript
const event = new CustomEvent('myEvent', {
    detail: { data: 'Hello!' }
});

document.dispatchEvent(event);
```

### 6. DOM Communication
Elements talking to each other:
- **Parent → Child** - Direct communication
- **Child → Parent** - Event bubbling
- **Sibling Communication** - Indirect messaging

## 🎯 Interactive Features

### Live Code Output
Every example includes:
- **Real-time output displays** - See results immediately
- **Color-coded log entries** - Info, success, warning, error
- **Timestamps** - Track when events occur
- **Clear buttons** - Reset demos

### Visual Indicators
- **Progress bars** - Show async operation progress
- **Status badges** - Loading, success, error states
- **Timer displays** - Compare performance (sequential vs parallel)
- **Animations** - Smooth entry animations

### Code Examples
- **Syntax-highlighted code blocks** - Easy to read
- **Complete working examples** - Copy and use
- **Inline explanations** - Comments in code

## 🚀 How to Use

1. **Open** `0-basics.html` in any modern browser
2. **Read** the explanation for each section
3. **Click** buttons to run demos
4. **Watch** the output in real-time
5. **Experiment** - modify inputs and see results
6. **Review** code examples at the bottom

## 📖 Learning Path

Follow this order for best understanding:

1. **Event Listeners** ← Start here
   - Foundation of all interaction
   - Understand event handling

2. **Callbacks** ← Then this
   - Functions as first-class citizens
   - See the limitations (callback hell)

3. **Promises** ← Solution to callbacks
   - Better async handling
   - Chaining operations

4. **Async/Await** ← Modern syntax
   - Cleaner than promises
   - Sequential vs parallel

5. **Custom Events** ← Building blocks
   - Create your own event system
   - Foundation for event bus patterns

6. **DOM Communication** ← Putting it together
   - Parent-child relationships
   - Event bubbling
   - Sibling messaging

## 🎓 Key Takeaways

After completing this tutorial, you'll understand:

### Concepts
- ✅ How events work in the browser
- ✅ Why callbacks lead to "callback hell"
- ✅ How Promises solve async problems
- ✅ When to use async/await vs Promises
- ✅ How to create custom events
- ✅ How DOM elements communicate

### Skills
- ✅ Add event listeners to elements
- ✅ Write and use callback functions
- ✅ Create and chain Promises
- ✅ Use async/await for cleaner code
- ✅ Dispatch and listen for custom events
- ✅ Implement parent-child communication

### Prerequisites for Advanced Examples
This tutorial prepares you for:
- **Example 1** - Window postMessage (uses events)
- **Example 2** - React Context (uses callbacks, events)
- **Example 3** - Web Workers (uses promises, postMessage)
- **Example 4** - React + Workers (uses async/await, promises)
- **Example 5** - Service Workers (uses promises, events, fetch)

## 💡 Why These Concepts Matter

### For postMessage (Example 1)
- **Events** - postMessage uses the message event
- **Callbacks** - Event handlers are callbacks

### For React Context (Example 2)
- **Callbacks** - Props passed to children
- **Custom Events** - EventBus implementation

### For Web Workers (Example 3 & 4)
- **Promises** - Worker responses wrapped in promises
- **Async/Await** - Clean worker communication
- **postMessage** - Worker messaging (similar to window.postMessage)

### For Service Workers (Example 5)
- **Promises** - Fetch API returns promises
- **Events** - Install, activate, fetch events
- **Async/Await** - Modern service worker code

## 🔧 Interactive Demos

### Demo 1: Click Counter
- Click button to increment counter
- See real-time event data
- Understand event objects

### Demo 2: Live Input
- Type in input field
- See character count update
- Learn input event handling

### Demo 3: Keyboard Capture
- Press any key
- See key codes and modifiers
- Understand keyboard events

### Demo 4: Callback Processing
- Enter a number
- See it doubled, squared, cubed
- Understand data transformation

### Demo 5: Callback Hell
- Watch nested callbacks execute
- See the pyramid of doom
- Understand why Promises were created

### Demo 6: Promise States
- Run a promise
- Watch state changes (pending → fulfilled/rejected)
- See status indicators

### Demo 7: Promise Chain
- Chain multiple operations
- See data flow through chain
- Understand .then() chaining

### Demo 8: Parallel Promises
- Run 3 promises at once
- Watch progress bar
- See all complete together

### Demo 9: Sequential vs Parallel
- Compare execution times
- See timer display
- Understand performance impact

### Demo 10: Custom Events
- Create custom events
- Pass data through events
- Multiple listeners for same event

### Demo 11: Parent-Child Communication
- Send message from parent to child
- See direct DOM manipulation
- Understand element relationships

### Demo 12: Event Bubbling
- Click child button
- Parent catches the event
- Understand event propagation

### Demo 13: Sibling Communication
- Send messages between siblings
- Use shared parent as mediator
- Understand indirect communication

## 📝 Code Examples Included

The page includes complete, syntax-highlighted examples for:
1. Event listener setup
2. Callback function definition
3. Promise creation and usage
4. Async/await implementation
5. Custom event dispatching

## 🎨 Design Features

- **Gradient background** - Modern, eye-catching
- **Card-based layout** - Organized sections
- **Color-coded outputs** - Easy to distinguish message types
- **Smooth animations** - Professional feel
- **Responsive design** - Works on all screen sizes
- **Clear typography** - Easy to read
- **Code syntax highlighting** - Professional code display

## 🔗 Navigation

- **Back to Overview** - Return to index.html
- **Next: Window postMessage** - Continue to Example 1

## ⚡ Performance

The demo is:
- **Lightweight** - Single HTML file (39KB)
- **No dependencies** - Pure vanilla JavaScript
- **Fast loading** - No external resources
- **Instant feedback** - All demos run client-side

## 🎯 Perfect For

- **Beginners** - Learning JavaScript async patterns
- **Students** - Understanding event-driven programming
- **Developers** - Refreshing on fundamentals
- **Interviewers** - Demonstrating concepts
- **Teachers** - Teaching web development

## 📚 Additional Resources

After completing this tutorial, explore:
- MDN: Event reference
- JavaScript.info: Promises, async/await
- Web.dev: Event handling best practices

---

**Ready to learn?** Open `0-basics.html` and start exploring! 🚀

This tutorial is the foundation for understanding all other examples in this collection.
