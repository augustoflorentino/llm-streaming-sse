import dotenv from 'dotenv';
import { app } from './app';
import { logger } from './common/logger';

dotenv.config();

const PORT = process.env.PORT || 3001;

const server = app.listen(PORT, () => {
  logger.info(`LLM Streaming SSE server started on port ${PORT}`);
});

process.on('SIGTERM', () => {
  logger.info('SIGTERM received');
  server.close(() => logger.info('Server closed'));
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received');
  server.close(() => logger.info('Server closed'));
  process.exit(0);
});
