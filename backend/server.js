import http from 'http';
import app from './app.js';
import { env } from './config/env.js';
import connectDB from './config/db.js';
import initSocket from './sockets/index.js';
import logger from './utils/logger.js';

const httpServer = http.createServer(app);

const io = initSocket(httpServer);

// Make the io instance available to controllers/services via app locals
// so any request handler can do: req.app.get('io').to(...).emit(...)
app.set('io', io);

const startServer = async () => {
  await connectDB();

  httpServer.listen(env.PORT, () => {
    logger.info(`InterviewIQ API server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
    logger.info(`Client CORS origin: ${env.CLIENT_URL}`);
  });
};

startServer();

// ---------- Graceful shutdown & crash safety ----------
const shutdown = (signal) => {
  logger.info(`${signal} received. Shutting down gracefully...`);
  httpServer.close(() => {
    logger.info('HTTP server closed.');
    process.exit(0);
  });

  // Force-exit if it hangs
  setTimeout(() => {
    logger.error('Forced shutdown after timeout.');
    process.exit(1);
  }, 10000).unref();
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('unhandledRejection', (reason) => {
  logger.error(`Unhandled Promise Rejection: ${reason instanceof Error ? reason.stack : reason}`);
});

process.on('uncaughtException', (error) => {
  logger.error(`Uncaught Exception: ${error.stack}`);
  process.exit(1);
});
