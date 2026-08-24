import { Server } from 'socket.io';
import { env } from '../config/env.js';
import { registerSocketHandlers } from './socketHandler.js';

/**
 * Creates and configures the Socket.io server bound to the given
 * HTTP server, and registers all connection/event handlers.
 * @param {import('http').Server} httpServer
 * @returns {import('socket.io').Server}
 */
export const initSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: env.CLIENT_URL,
      credentials: true,
    },
    pingTimeout: 60000,
  });

  registerSocketHandlers(io);

  return io;
};

export default initSocket;
