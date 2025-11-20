import { useEffect, useRef, useState, useCallback } from 'react';

export function useAIAgent() {
  const workerRef = useRef(null);
  const [isReady, setIsReady] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [error, setError] = useState(null);
  const [streamingText, setStreamingText] = useState('');
  const messageHandlersRef = useRef(new Map());

  useEffect(() => {
    // Create worker
    try {
      workerRef.current = new Worker('/workers/ai-agent.worker.js');

      workerRef.current.onmessage = (event) => {
        const { type, error: errorMsg } = event.data;

        if (type === 'READY') {
          setIsReady(true);
          return;
        }

        if (type === 'ERROR') {
          setError(errorMsg);
          setIsThinking(false);
          return;
        }

        if (type === 'INITIALIZED') {
          setIsInitialized(true);
          return;
        }

        if (type === 'THINKING') {
          setIsThinking(true);
          return;
        }

        if (type === 'STREAM_START') {
          setIsThinking(false);
          setStreamingText('');
          return;
        }

        if (type === 'STREAM_CHUNK') {
          setStreamingText(event.data.fullText);
        }

        if (type === 'STREAM_END') {
          setIsThinking(false);
        }

        // Call registered handler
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
    }

    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
      }
    };
  }, []);

  const initialize = useCallback((apiKey) => {
    if (workerRef.current && isReady) {
      workerRef.current.postMessage({
        type: 'INIT',
        data: { apiKey },
      });
    }
  }, [isReady]);

  const sendMessage = useCallback((messages, systemPrompt) => {
    if (workerRef.current && isInitialized) {
      setError(null);
      workerRef.current.postMessage({
        type: 'SEND_MESSAGE',
        data: { messages, systemPrompt },
      });
    }
  }, [isInitialized]);

  const streamMessage = useCallback((messages, systemPrompt) => {
    if (workerRef.current && isInitialized) {
      setError(null);
      setStreamingText('');
      workerRef.current.postMessage({
        type: 'STREAM_MESSAGE',
        data: { messages, systemPrompt },
      });
    }
  }, [isInitialized]);

  const onMessage = useCallback((type, handler) => {
    messageHandlersRef.current.set(type, handler);
  }, []);

  return {
    initialize,
    sendMessage,
    streamMessage,
    onMessage,
    isReady,
    isInitialized,
    isThinking,
    streamingText,
    error,
  };
}
