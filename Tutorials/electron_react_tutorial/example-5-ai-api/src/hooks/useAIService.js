import { useState, useCallback, useEffect } from 'react';

const API_BASE = 'http://localhost:3001';

export function useAIService() {
  const [isHealthy, setIsHealthy] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [error, setError] = useState(null);
  const [streamingText, setStreamingText] = useState('');

  // Check health on mount
  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 5000);
    return () => clearInterval(interval);
  }, []);

  const checkHealth = async () => {
    try {
      const response = await fetch(`${API_BASE}/health`);
      const data = await response.json();
      setIsHealthy(data.status === 'ok');
      setIsInitialized(data.initialized);
    } catch (err) {
      setIsHealthy(false);
      setError('AI service not available');
    }
  };

  const initialize = useCallback(async (apiKey) => {
    try {
      setError(null);
      const response = await fetch(`${API_BASE}/api/initialize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey }),
      });

      const data = await response.json();

      if (data.success) {
        setIsInitialized(true);
      } else {
        setError(data.error || 'Initialization failed');
      }
    } catch (err) {
      setError(err.message);
    }
  }, []);

  const sendMessage = useCallback(async (messages, systemPrompt) => {
    try {
      setError(null);
      setIsThinking(true);

      const response = await fetch(`${API_BASE}/api/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages, systemPrompt }),
      });

      const data = await response.json();
      setIsThinking(false);

      if (data.success) {
        return data.response;
      } else {
        setError(data.error);
        return null;
      }
    } catch (err) {
      setError(err.message);
      setIsThinking(false);
      return null;
    }
  }, []);

  const streamMessage = useCallback(async (messages, systemPrompt, onChunk) => {
    try {
      setError(null);
      setIsThinking(true);
      setStreamingText('');

      const response = await fetch(`${API_BASE}/api/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages, systemPrompt }),
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullText = '';

      setIsThinking(false);

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = JSON.parse(line.slice(6));

            if (data.type === 'chunk') {
              fullText += data.text;
              setStreamingText(fullText);
              if (onChunk) onChunk(data.text, fullText);
            } else if (data.type === 'done') {
              return fullText;
            } else if (data.type === 'error') {
              setError(data.error);
              return null;
            }
          }
        }
      }

      return fullText;
    } catch (err) {
      setError(err.message);
      setIsThinking(false);
      return null;
    }
  }, []);

  return {
    initialize,
    sendMessage,
    streamMessage,
    isHealthy,
    isInitialized,
    isThinking,
    streamingText,
    error,
  };
}
