import { useEffect, useRef, useState, useCallback } from 'react';

/**
 * Custom hook for managing a Web Worker
 * @param {Function} workerFn - Worker function or worker URL
 * @returns {Object} Worker state and postMessage function
 */
export function useWebWorker(workerFn) {
  const workerRef = useRef(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Create worker from function
    let workerUrl;

    if (typeof workerFn === 'function') {
      const blob = new Blob([`(${workerFn.toString()})()`], {
        type: 'application/javascript'
      });
      workerUrl = URL.createObjectURL(blob);
      workerRef.current = new Worker(workerUrl);
    } else if (typeof workerFn === 'string') {
      // Assume it's a URL
      workerRef.current = new Worker(workerFn, { type: 'module' });
    }

    // Handle messages from worker
    workerRef.current.onmessage = (event) => {
      const { type, data, progress: workerProgress } = event.data;

      if (type === 'progress') {
        setProgress(workerProgress || 0);
      } else if (type === 'complete') {
        setResult(data);
        setLoading(false);
        setProgress(100);
      } else {
        // Default: treat as result
        setResult(event.data);
        setLoading(false);
        setProgress(100);
      }
    };

    // Handle errors
    workerRef.current.onerror = (err) => {
      setError(err.message || 'Worker error');
      setLoading(false);
    };

    // Cleanup
    return () => {
      workerRef.current?.terminate();
      if (workerUrl) {
        URL.revokeObjectURL(workerUrl);
      }
    };
  }, [workerFn]);

  const postMessage = useCallback((message) => {
    setLoading(true);
    setError(null);
    setProgress(0);
    setResult(null);
    workerRef.current?.postMessage(message);
  }, []);

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
    setLoading(false);
    setProgress(0);
  }, []);

  return { result, error, loading, progress, postMessage, reset };
}
