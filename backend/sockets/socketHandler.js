import { verifyAccessToken } from '../utils/generateTokens.js';
import User from '../models/User.js';
import logger from '../utils/logger.js';

/**
 * Map of userId -> Set of connected socket ids.
 * Lets us push events to every tab/device a user has open.
 */
const userSocketMap = new Map();

export const getUserSocketIds = (userId) => Array.from(userSocketMap.get(String(userId)) || []);

const addUserSocket = (userId, socketId) => {
  const key = String(userId);
  if (!userSocketMap.has(key)) userSocketMap.set(key, new Set());
  userSocketMap.get(key).add(socketId);
};

const removeUserSocket = (userId, socketId) => {
  const key = String(userId);
  const set = userSocketMap.get(key);
  if (!set) return;
  set.delete(socketId);
  if (set.size === 0) userSocketMap.delete(key);
};

/**
 * Authenticates an incoming socket connection using the access token
 * passed in the handshake auth payload: io(url, { auth: { token } }).
 */
const socketAuthMiddleware = async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];

    if (!token) {
      return next(new Error('Authentication token missing.'));
    }

    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.id).select('_id name role isBlocked');

    if (!user || user.isBlocked) {
      return next(new Error('Unauthorized socket connection.'));
    }

    socket.userId = String(user._id);
    socket.userRole = user.role;
    return next();
  } catch (error) {
    return next(new Error('Invalid or expired token.'));
  }
};

/**
 * Registers all socket.io connection/event handling for the app.
 * @param {import('socket.io').Server} io
 */
export const registerSocketHandlers = (io) => {
  io.use(socketAuthMiddleware);

  io.on('connection', (socket) => {
    addUserSocket(socket.userId, socket.id);
    socket.join(`user:${socket.userId}`);

    logger.info(`Socket connected: user=${socket.userId} socket=${socket.id}`);

    // Live mock interview session room (question sync, timer sync across tabs)
    socket.on('interview:join', (interviewId) => {
      if (!interviewId) return;
      socket.join(`interview:${interviewId}`);
    });

    socket.on('interview:leave', (interviewId) => {
      if (!interviewId) return;
      socket.leave(`interview:${interviewId}`);
    });

    socket.on('interview:typing', ({ interviewId, isRecording }) => {
      if (!interviewId) return;
      socket.to(`interview:${interviewId}`).emit('interview:peerStatus', {
        userId: socket.userId,
        isRecording,
      });
    });

    socket.on('disconnect', () => {
      removeUserSocket(socket.userId, socket.id);
      logger.info(`Socket disconnected: user=${socket.userId} socket=${socket.id}`);
    });
  });
};

/**
 * Emits a real-time event to every connected socket for a given user.
 * Used by controllers/services (e.g. notificationService) to push
 * live updates such as new notifications or badge unlocks.
 * @param {import('socket.io').Server} io
 * @param {string} userId
 * @param {string} event
 * @param {any} payload
 */
export const emitToUser = (io, userId, event, payload) => {
  if (!io || !userId) return;
  io.to(`user:${userId}`).emit(event, payload);
};

export default registerSocketHandlers;
