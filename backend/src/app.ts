import express, { Request, Response } from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import { SSEManager } from './sse/sse-manager';
import { LLMSimulator } from './llm/llm-simulator';
import { logger } from './common/logger';

const app = express();

app.use(cors());
app.use(express.json());

const sseManager = new SSEManager();
const llmSimulator = new LLMSimulator();

app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', connections: sseManager.getClientCount() });
});

app.get('/api/stream', (req: Request, res: Response) => {
  const clientId = uuidv4();
  sseManager.addClient(clientId, res);

  res.write(`event: connected\ndata: ${JSON.stringify({ clientId })}\n\n`);
});

app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { prompt, clientId } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    if (!clientId) {
      return res.status(400).json({ error: 'Client ID is required' });
    }

    res.json({ message: 'Streaming started' });

    await llmSimulator.streamResponse(prompt, {
      onChunk: (chunk) => {
        sseManager.sendChunk(clientId, chunk);
      },
      onComplete: () => {
        sseManager.sendEvent(clientId, 'done', { message: 'Stream complete' });
      },
      onError: (error) => {
        sseManager.sendEvent(clientId, 'error', { message: error.message });
      },
    });
  } catch (error: any) {
    logger.error('Chat error', error);
    res.status(500).json({ error: error.message });
  }
});

app.use((err: Error, _req: Request, res: Response, _next: any) => {
  logger.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

export { app };
