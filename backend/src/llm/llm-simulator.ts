import { logger } from '../common/logger';

export interface StreamCallback {
  onChunk: (chunk: string) => void;
  onComplete: () => void;
  onError?: (error: Error) => void;
}

export class LLMSimulator {
  private responses = [
    "Hello! I'm a simulated LLM. This text is being streamed word by word to demonstrate Server-Sent Events in action.",
    "Server-Sent Events (SSE) is a simple and efficient way to stream data from server to client. Unlike WebSockets, SSE is unidirectional and works over HTTP.",
    "The main advantage of SSE is simplicity. You don't need a separate protocol or library - it's built on top of regular HTTP responses with a special content type.",
    "In a real implementation, you would integrate with OpenAI, Anthropic, or another LLM provider. The streaming mechanism would be the same - chunks arrive progressively.",
    "This simulator breaks text into words and sends them with realistic delays to mimic actual LLM behavior. Notice how the text appears gradually, just like ChatGPT.",
  ];

  async streamResponse(prompt: string, callback: StreamCallback): Promise<void> {
    try {
      const response = this.selectResponse(prompt);
      const words = response.split(' ');

      for (let i = 0; i < words.length; i++) {
        const word = words[i] + (i < words.length - 1 ? ' ' : '');
        const delay = this.calculateDelay();

        await this.sleep(delay);
        callback.onChunk(word);
      }

      callback.onComplete();
    } catch (error) {
      logger.error('LLM simulation error', error);
      if (callback.onError) {
        callback.onError(error as Error);
      }
    }
  }

  private selectResponse(prompt: string): string {
    const index = Math.abs(this.hashCode(prompt)) % this.responses.length;
    return this.responses[index];
  }

  private calculateDelay(): number {
    return 50 + Math.random() * 100;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private hashCode(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash;
  }
}
