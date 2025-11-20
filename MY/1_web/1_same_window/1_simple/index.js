

window.addEventListener("message", (ev) =>{
    console.log("New message (subscribed from index.js)")
    console.log(ev)
})

window.addEventListener("my-message", (ev) =>{
    console.log("New my-message (subscribed from index.js)")
    console.log(ev)
})

window.addEventListener("my-custom-message", (ev) =>{
    console.log("New my-custom-message (subscribed from index.js)")
    console.log(ev)
})

// Overkill for communication WITHIN the same window
window.postMessage("Hello 1 (send from index.js)")
window.postMessage("Hello 2 (send from index.js)")

// Custom message
window.dispatchEvent(new MessageEvent("my-message", { data: "Holla 1 (my-message send from index.js)" }))

// Custom event
window.dispatchEvent(new CustomEvent("my-custom-message", { detail: "Holla 2 (my-custom-message send from index.js)" }))