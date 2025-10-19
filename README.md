# LLM Streaming with Server-Sent Events

Simple demo showing how to stream LLM responses using Server-Sent Events (SSE) - the same technique ChatGPT and Claude use to show text word-by-word.

## What it does

- Streams text progressively from server to browser
- Uses SSE (simpler than WebSockets for one-way communication)
- Includes a working chat interface
- Supports multiple connections at once

## Tech Stack

- Node.js + TypeScript + Express
- Server-Sent Events (SSE)
- Vanilla JavaScript frontend
- Tailwind CSS
- Docker

## How It Works

1. Browser connects to `/api/stream` (keeps connection open)
2. User types a message and hits send
3. Message sent to `/api/chat` via POST
4. Server streams response back word-by-word through the SSE connection
5. Frontend displays each word as it arrives

SSE is just HTTP with `Content-Type: text/event-stream` - simpler than WebSockets when you only need server-to-client communication.

## Run It

```bash
docker-compose up -d
```

Then open:
- Frontend: http://localhost:3100
- Backend health: http://localhost:3101/health

That's it. Docker handles everything.

## Testing the API

Connect to SSE stream:
```bash
curl -N http://localhost:3101/api/stream
```

Send a message (use the clientId from above):
```bash
curl -X POST http://localhost:3101/api/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Hello","clientId":"your-client-id"}'
```

## Key Files

- `backend/src/sse/sse-manager.ts` - Handles SSE connections
- `backend/src/llm/llm-simulator.ts` - Simulates streaming responses
- `frontend/index.html` - Chat UI

## Use With Real LLMs

Replace `llm-simulator.ts` with actual OpenAI/Anthropic calls. The streaming pattern stays the same - just swap the data source.

## Author

Created by [Augusto Florentino](https://augustoflorentino.com)

## License

MIT
