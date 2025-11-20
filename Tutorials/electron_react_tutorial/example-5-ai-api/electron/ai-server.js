const express = require('express');
const cors = require('cors');
const Anthropic = require('@anthropic-ai/sdk').default;

class AIServer {
  constructor(port = 3001) {
    this.port = port;
    this.app = express();
    this.anthropic = null;
    this.setupMiddleware();
    this.setupRoutes();
  }

  setupMiddleware() {
    this.app.use(cors());
    this.app.use(express.json());
  }

  setupRoutes() {
    // Health check
    this.app.get('/health', (req, res) => {
      res.json({
        status: 'ok',
        initialized: !!this.anthropic,
      });
    });

    // Initialize with API key
    this.app.post('/api/initialize', (req, res) => {
      try {
        const { apiKey } = req.body;

        if (!apiKey) {
          return res.status(400).json({ error: 'API key required' });
        }

        this.anthropic = new Anthropic({ apiKey });

        res.json({
          success: true,
          message: 'AI service initialized',
        });
      } catch (error) {
        res.status(500).json({
          error: error.message,
        });
      }
    });

    // Send message (non-streaming)
    this.app.post('/api/message', async (req, res) => {
      try {
        if (!this.anthropic) {
          return res.status(400).json({ error: 'Service not initialized' });
        }

        const { messages, systemPrompt } = req.body;

        const response = await this.anthropic.messages.create({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 4096,
          system: systemPrompt || 'You are a helpful AI assistant.',
          messages: messages,
        });

        res.json({
          success: true,
          response: {
            content: response.content[0].text,
            usage: response.usage,
            model: response.model,
          },
        });
      } catch (error) {
        res.status(500).json({
          error: error.message,
          details: error.stack,
        });
      }
    });

    // Stream message (SSE)
    this.app.post('/api/stream', async (req, res) => {
      try {
        if (!this.anthropic) {
          return res.status(400).json({ error: 'Service not initialized' });
        }

        const { messages, systemPrompt } = req.body;

        // Set headers for SSE
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        const stream = await this.anthropic.messages.create({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 4096,
          system: systemPrompt || 'You are a helpful AI assistant.',
          messages: messages,
          stream: true,
        });

        for await (const event of stream) {
          if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
            res.write(`data: ${JSON.stringify({
              type: 'chunk',
              text: event.delta.text,
            })}\n\n`);
          }

          if (event.type === 'message_stop') {
            res.write(`data: ${JSON.stringify({
              type: 'done',
            })}\n\n`);
            res.end();
          }
        }
      } catch (error) {
        res.write(`data: ${JSON.stringify({
          type: 'error',
          error: error.message,
        })}\n\n`);
        res.end();
      }
    });
  }

  start() {
    return new Promise((resolve) => {
      this.server = this.app.listen(this.port, () => {
        console.log(`AI Server running on port ${this.port}`);
        resolve(this.port);
      });
    });
  }

  stop() {
    return new Promise((resolve) => {
      if (this.server) {
        this.server.close(() => {
          console.log('AI Server stopped');
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
}

// If run directly
if (require.main === module) {
  const server = new AIServer();
  server.start();

  process.on('SIGINT', async () => {
    await server.stop();
    process.exit(0);
  });
}

module.exports = AIServer;
