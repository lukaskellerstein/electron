// SharedWorker - Shared across multiple tabs/windows
// This worker acts as a message hub/broker between all connected tabs

console.log('[SharedWorker] Worker started');

// Store all connected ports
const connections = new Map();
let connectionIdCounter = 0;

// Handle new connections
self.onconnect = (event) => {
    const port = event.ports[0];
    const connectionId = ++connectionIdCounter;

    console.log(`[SharedWorker] New connection: ${connectionId}`);

    // Store the port with its ID
    connections.set(connectionId, {
        port: port,
        tabId: null,
        connectedAt: Date.now()
    });

    // Send connection confirmation
    port.postMessage({
        type: 'CONNECTED',
        connectionId: connectionId,
        timestamp: Date.now()
    });

    // Listen for messages from this port
    port.onmessage = (messageEvent) => {
        const data = messageEvent.data;
        console.log(`[SharedWorker] Received from ${connectionId}:`, data);

        // Store tab ID if provided
        if (data.tabId) {
            const connection = connections.get(connectionId);
            if (connection) {
                connection.tabId = data.tabId;
            }
        }

        // Handle different message types
        switch (data.type) {
            case 'MESSAGE':
            case 'PING':
            case 'PRESENCE':
                // Broadcast to all other connections
                broadcastToOthers(connectionId, data);
                break;

            case 'REQUEST_CONNECTIONS':
                // Send list of all connections
                sendConnectionList(port, connectionId);
                break;

            case 'DIRECT_MESSAGE':
                // Send message to specific connection
                sendDirectMessage(data.targetConnectionId, data);
                break;

            default:
                console.log(`[SharedWorker] Unknown message type: ${data.type}`);
        }
    };

    // Handle port closing
    port.addEventListener('close', () => {
        console.log(`[SharedWorker] Connection ${connectionId} closed`);
        connections.delete(connectionId);

        // Notify others about disconnection
        broadcastToAll({
            type: 'CONNECTION_CLOSED',
            connectionId: connectionId,
            timestamp: Date.now()
        });
    });

    port.start();
};

// Broadcast message to all connections except sender
function broadcastToOthers(senderConnectionId, data) {
    const enrichedData = {
        ...data,
        fromConnectionId: senderConnectionId,
        timestamp: data.timestamp || Date.now()
    };

    connections.forEach((connection, connectionId) => {
        if (connectionId !== senderConnectionId) {
            try {
                connection.port.postMessage(enrichedData);
            } catch (error) {
                console.error(`[SharedWorker] Error sending to ${connectionId}:`, error);
                connections.delete(connectionId);
            }
        }
    });
}

// Broadcast message to all connections
function broadcastToAll(data) {
    connections.forEach((connection, connectionId) => {
        try {
            connection.port.postMessage(data);
        } catch (error) {
            console.error(`[SharedWorker] Error sending to ${connectionId}:`, error);
            connections.delete(connectionId);
        }
    });
}

// Send connection list to requesting port
function sendConnectionList(port, requestingConnectionId) {
    const connectionList = Array.from(connections.entries()).map(([id, conn]) => ({
        connectionId: id,
        tabId: conn.tabId,
        connectedAt: conn.connectedAt,
        isYou: id === requestingConnectionId
    }));

    port.postMessage({
        type: 'CONNECTION_LIST',
        connections: connectionList,
        totalConnections: connections.size,
        timestamp: Date.now()
    });
}

// Send direct message to specific connection
function sendDirectMessage(targetConnectionId, data) {
    const connection = connections.get(targetConnectionId);
    if (connection) {
        try {
            connection.port.postMessage(data);
        } catch (error) {
            console.error(`[SharedWorker] Error sending direct message to ${targetConnectionId}:`, error);
            connections.delete(targetConnectionId);
        }
    } else {
        console.log(`[SharedWorker] Target connection ${targetConnectionId} not found`);
    }
}

// Periodic cleanup of dead connections (optional)
setInterval(() => {
    console.log(`[SharedWorker] Active connections: ${connections.size}`);
}, 30000);
