# LLM Streaming with Server-Sent Events

## Concept Being Demonstrated

This POC demonstrates **LLM response streaming** using **Server-Sent Events (SSE)** - the same technique used by ChatGPT, Claude, and other AI chatbots to show responses word-by-word in real-time.

Key features:
- Server-Sent Events for efficient unidirectional streaming
- Simulated LLM with realistic word-by-word delivery
- Chat interface with typing indicators
- Support for multiple concurrent connections
- Simple HTTP-based protocol (no WebSocket complexity)

## Use Cases

- **AI Chatbots**: Stream LLM responses like ChatGPT
- **Real-time notifications**: Server pushes updates to clients
- **Live feeds**: News, sports scores, stock prices
- **Progress updates**: Long-running tasks status
- **Log streaming**: Server logs to browser console
- **Collaborative editing**: Broadcast changes to all users

## Technologies Used

- **Node.js 18+** with TypeScript
- **Express.js** - REST API
- **Server-Sent Events (SSE)** - HTML5 standard for server push
- **Vanilla JavaScript** - Frontend
- **Tailwind CSS** - UI styling
- **Docker** - Containerization

## Project Structure

```
llm-streaming-sse/
├── backend/
│   ├── src/
│   │   ├── sse/
│   │   │   └── sse-manager.ts          # SSE connection management
│   │   ├── llm/
│   │   │   └── llm-simulator.ts        # Simulated LLM
│   │   ├── common/
│   │   │   └── logger.ts
│   │   ├── app.ts
│   │   └── main.ts
│   └── Dockerfile
├── frontend/
│   └── index.html                      # Chat interface
├── docker-compose.yml
└── README.md
```

## How It Works

### 1. Server-Sent Events (SSE)

SSE is a simple HTTP-based protocol for server-to-client streaming:

```
Client                    Server
  |                         |
  |--- GET /api/stream ---->|
  |                         |
  |<-- Content-Type: text/event-stream
  |                         |
  |<-- data: {"chunk":"Hello"}
  |<-- data: {"chunk":" world"}
  |<-- event: done
  |                         |
```

**Headers**:
```
Content-Type: text/event-stream
Cache-Control: no-cache
Connection: keep-alive
```

**Event format**:
```
data: {"chunk":"word"}\n\n
```

### 2. Connection Flow

```
1. Client connects to /api/stream (SSE)
2. Server assigns client ID and keeps connection open
3. Client sends prompt via POST /api/chat
4. Server streams chunks via existing SSE connection
5. Server sends 'done' event when complete
```

### 3. LLM Simulation

The simulator mimics real LLM behavior:

```typescript
async streamResponse(prompt, callback) {
  const words = response.split(' ');

  for (const word of words) {
    await sleep(50 + random(100));
    callback.onChunk(word);
  }

  callback.onComplete();
}
```

### 4. SSE vs WebSocket

| Feature | SSE | WebSocket |
|---------|-----|-----------|
| Direction | Server → Client | Bidirectional |
| Protocol | HTTP | Custom (ws://) |
| Complexity | Simple | Complex |
| Auto-reconnect | Built-in | Manual |
| Use case | Server push | Real-time chat |

SSE is perfect for LLM streaming because:
- Only server needs to push data
- Simpler than WebSocket
- Works through proxies/firewalls
- Built-in browser support

## Setup & Run

### Quick Start

```bash
cd llm-streaming-sse

docker-compose up -d

open http://localhost:3000
```

### Local Development

```bash
# Backend
cd backend
npm install
cp .env.example .env
npm run dev

# Frontend
open frontend/index.html
```

## API Examples

### 1. Connect to SSE Stream

```bash
curl -N http://localhost:3001/api/stream
```

Response (continuous stream):
```
event: connected
data: {"clientId":"uuid-here"}

```

### 2. Send Chat Message

```bash
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Hello",
    "clientId": "uuid-from-sse"
  }'
```

### 3. SSE Events

**Chunk event** (each word):
```
data: {"chunk":"Hello"}

data: {"chunk":" world"}

```

**Done event**:
```
event: done
data: {"message":"Stream complete"}

```

### 4. Using EventSource (Browser)

```javascript
const eventSource = new EventSource('http://localhost:3001/api/stream');

eventSource.addEventListener('connected', (e) => {
  const { clientId } = JSON.parse(e.data);
  console.log('Connected:', clientId);
});

eventSource.addEventListener('message', (e) => {
  const { chunk } = JSON.parse(e.data);
  console.log('Chunk:', chunk);
});

eventSource.addEventListener('done', () => {
  console.log('Stream complete');
});
```

## Frontend Features

### Chat Interface

- Real-time connection status indicator
- Message history with user/assistant distinction
- Typing indicator (blinking cursor)
- Word-by-word streaming display
- Auto-reconnection on disconnect

### User Experience

- Messages appear gradually like ChatGPT
- Smooth scrolling to bottom
- Enter key to send
- Visual feedback for all states

## Key Files

- **`backend/src/sse/sse-manager.ts`** - Manages SSE connections, sends events and chunks
- **`backend/src/llm/llm-simulator.ts`** - Simulates LLM with realistic streaming delays
- **`frontend/index.html`** - Complete chat interface with SSE client

## Learning Resources

- [SSE Specification](https://html.spec.whatwg.org/multipage/server-sent-events.html)
- [MDN EventSource](https://developer.mozilla.org/en-US/docs/Web/API/EventSource)
- [OpenAI Streaming](https://platform.openai.com/docs/api-reference/streaming)
- [SSE vs WebSocket](https://ably.com/topic/server-sent-events-vs-websockets)

## Advanced Usage

### Integrating with Real LLM

```typescript
import OpenAI from 'openai';

const openai = new OpenAI();

async streamResponse(prompt, callback) {
  const stream = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: [{ role: 'user', content: prompt }],
    stream: true,
  });

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content;
    if (content) {
      callback.onChunk(content);
    }
  }

  callback.onComplete();
}
```

### Error Handling

```typescript
eventSource.onerror = (error) => {
  console.error('Connection lost, reconnecting...', error);
  setTimeout(connectSSE, 3000);
};
```

### Heartbeat

```typescript
setInterval(() => {
  clients.forEach((client) => {
    client.write(': heartbeat\n\n');
  });
}, 30000);
```

## Benefits

1. **Simple**: Built on HTTP, no special protocol
2. **Efficient**: Keeps connection open, no polling
3. **Browser Native**: EventSource API built-in
4. **Auto-Reconnect**: Browser handles reconnection
5. **Text-Based**: Easy to debug and test
6. **Scalable**: Works through proxies and CDNs

## Limitations & Trade-offs

- **One Direction**: Only server → client (use REST for client → server)
- **Text Only**: Binary data needs encoding
- **Connection Limits**: Browsers limit connections per domain (6)
- **No Request Headers**: Can't update headers after connection

## Production Considerations

1. **Reverse Proxy**: Configure Nginx/Apache for SSE
   ```nginx
   proxy_set_header Connection '';
   proxy_http_version 1.1;
   chunked_transfer_encoding off;
   proxy_buffering off;
   proxy_cache off;
   ```

2. **Timeouts**: Increase server timeout for long-lived connections
3. **Load Balancing**: Use sticky sessions or shared state (Redis)
4. **Error Recovery**: Client should auto-reconnect with exponential backoff
5. **Resource Cleanup**: Close connections properly to prevent leaks

## Testing

```bash
# Test SSE endpoint
curl -N http://localhost:3001/api/stream

# Test with multiple clients
for i in {1..5}; do
  curl -N http://localhost:3001/api/stream &
done
```

## License

MIT
