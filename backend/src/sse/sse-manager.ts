import { Response } from 'express';
import { logger } from '../common/logger';

export class SSEManager {
  private clients: Map<string, Response> = new Map();

  addClient(id: string, res: Response): void {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    this.clients.set(id, res);

    res.on('close', () => {
      this.clients.delete(id);
      logger.info('SSE client disconnected', { clientId: id });
    });

    logger.info('SSE client connected', { clientId: id, totalClients: this.clients.size });
  }

  sendEvent(clientId: string, event: string, data: any): boolean {
    const client = this.clients.get(clientId);

    if (!client) {
      return false;
    }

    try {
      client.write(`event: ${event}\n`);
      client.write(`data: ${JSON.stringify(data)}\n\n`);
      return true;
    } catch (error) {
      logger.error('Failed to send SSE event', { clientId, error });
      this.clients.delete(clientId);
      return false;
    }
  }

  sendChunk(clientId: string, chunk: string): boolean {
    const client = this.clients.get(clientId);

    if (!client) {
      return false;
    }

    try {
      client.write(`data: ${JSON.stringify({ chunk })}\n\n`);
      return true;
    } catch (error) {
      logger.error('Failed to send chunk', { clientId, error });
      this.clients.delete(clientId);
      return false;
    }
  }

  endStream(clientId: string): void {
    const client = this.clients.get(clientId);

    if (client) {
      client.write('event: done\ndata: {}\n\n');
      client.end();
      this.clients.delete(clientId);
    }
  }

  getClientCount(): number {
    return this.clients.size;
  }
}
