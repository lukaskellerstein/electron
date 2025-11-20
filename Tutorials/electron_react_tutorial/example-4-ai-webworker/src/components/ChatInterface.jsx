import React, { useState, useRef, useEffect } from 'react';
import { MessageList } from './MessageList';
import './ChatInterface.css';

export function ChatInterface({ agent }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('You are a helpful AI assistant.');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Register message handler
    agent.onMessage('MESSAGE_COMPLETE', (data) => {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.response.content,
        },
      ]);
    });

    agent.onMessage('STREAM_END', (data) => {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.fullText,
        },
      ]);
    });
  }, [agent]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, agent.streamingText]);

  const handleSend = () => {
    if (!input.trim() || agent.isThinking) return;

    const userMessage = { role: 'user', content: input };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');

    // Convert to Anthropic format
    const apiMessages = newMessages.map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));

    // Use streaming
    agent.streamMessage(apiMessages, systemPrompt);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  return (
    <div className="chat-interface">
      <div className="chat-header">
        <h2>Claude AI Chat</h2>
        <button onClick={clearChat} className="clear-button">
          Clear Chat
        </button>
      </div>

      <div className="system-prompt">
        <label>
          System Prompt:
          <input
            type="text"
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            disabled={agent.isThinking}
          />
        </label>
      </div>

      <MessageList messages={messages} streamingText={agent.streamingText} />

      <div ref={messagesEndRef} />

      <div className="chat-input">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type your message... (Enter to send, Shift+Enter for new line)"
          disabled={agent.isThinking}
          rows="3"
        />
        <button
          onClick={handleSend}
          disabled={agent.isThinking || !input.trim()}
        >
          {agent.isThinking ? 'Thinking...' : 'Send'}
        </button>
      </div>

      {agent.error && (
        <div className="error-message">Error: {agent.error}</div>
      )}
    </div>
  );
}
