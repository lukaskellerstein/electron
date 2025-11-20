import { useEffect, useRef, useState, useCallback } from 'react';

export function useWorker(workerPath) {
  const workerRef = useRef(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState(null);
  const messageHandlersRef = useRef(new Map());

  useEffect(() => {
    // Create worker
    try {
      workerRef.current = new Worker(workerPath);

      workerRef.current.onmessage = (event) => {
        const { type } = event.data;

        if (type === 'READY') {
          setIsReady(true);
          return;
        }

        // Call registered handler for this message type
        const handler = messageHandlersRef.current.get(type);
        if (handler) {
          handler(event.data);
        }
      };

      workerRef.current.onerror = (error) => {
        setError(error.message);
        console.error('Worker error:', error);
      };
    } catch (err) {
      setError(err.message);
      console.error('Failed to create worker:', err);
    }

    // Cleanup
    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
      }
    };
  }, [workerPath]);

  // Register message handler
  const onMessage = useCallback((type, handler) => {
    messageHandlersRef.current.set(type, handler);
  }, []);

  // Send message to worker
  const postMessage = useCallback((message) => {
    if (workerRef.current && isReady) {
      workerRef.current.postMessage(message);
    } else {
      console.warn('Worker not ready');
    }
  }, [isReady]);

  return {
    postMessage,
    onMessage,
    isReady,
    error,
  };
}
