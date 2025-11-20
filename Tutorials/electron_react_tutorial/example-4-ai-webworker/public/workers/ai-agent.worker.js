// Import Anthropic SDK in worker
importScripts('https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@0.27.3/dist/anthropic.min.js');

let anthropic;
let isInitialized = false;

// Initialize Anthropic client
self.addEventListener('message', async (event) => {
  const { type, data } = event.data;

  try {
    switch (type) {
      case 'INIT':
        await initializeAgent(data.apiKey);
        break;

      case 'SEND_MESSAGE':
        await sendMessage(data);
        break;

      case 'STREAM_MESSAGE':
        await streamMessage(data);
        break;

      default:
        self.postMessage({
          type: 'ERROR',
          error: 'Unknown message type',
        });
    }
  } catch (error) {
    self.postMessage({
      type: 'ERROR',
      error: error.message,
      details: error.stack,
    });
  }
});

async function initializeAgent(apiKey) {
  try {
    anthropic = new Anthropic({
      apiKey: apiKey,
    });

    isInitialized = true;

    self.postMessage({
      type: 'INITIALIZED',
      message: 'AI Agent initialized successfully',
    });
  } catch (error) {
    self.postMessage({
      type: 'ERROR',
      error: 'Failed to initialize AI agent: ' + error.message,
    });
  }
}

async function sendMessage(data) {
  if (!isInitialized) {
    throw new Error('Agent not initialized');
  }

  const { messages, systemPrompt } = data;

  self.postMessage({
    type: 'THINKING',
    message: 'AI is thinking...',
  });

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4096,
    system: systemPrompt || 'You are a helpful AI assistant.',
    messages: messages,
  });

  self.postMessage({
    type: 'MESSAGE_COMPLETE',
    response: {
      content: response.content[0].text,
      usage: response.usage,
      model: response.model,
    },
  });
}

async function streamMessage(data) {
  if (!isInitialized) {
    throw new Error('Agent not initialized');
  }

  const { messages, systemPrompt } = data;

  self.postMessage({
    type: 'STREAM_START',
    message: 'Starting stream...',
  });

  const stream = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4096,
    system: systemPrompt || 'You are a helpful AI assistant.',
    messages: messages,
    stream: true,
  });

  let fullText = '';

  for await (const event of stream) {
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
      fullText += event.delta.text;

      self.postMessage({
        type: 'STREAM_CHUNK',
        chunk: event.delta.text,
        fullText: fullText,
      });
    }

    if (event.type === 'message_stop') {
      self.postMessage({
        type: 'STREAM_END',
        fullText: fullText,
      });
    }
  }
}

self.postMessage({ type: 'READY' });
