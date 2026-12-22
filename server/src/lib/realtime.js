// Real-time Socket.IO hub: JWT-authenticated presence tracking, live typing indicators, and instant state sync.
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { config } from '../config.js';

let io = null;
const onlineCounts = new Map();

export function getOnlineUserIds() {
  return Array.from(onlineCounts.keys());
}

export function initRealtime(httpServer, clientOrigins) {
  io = new Server(httpServer, {
    cors: { origin: clientOrigins, credentials: true },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication required.'));
    try {
      const payload = jwt.verify(String(token), config.jwtSecret);
      socket.userId = payload.sub;
      return next();
    } catch {
      return next(new Error('Invalid or expired session token.'));
    }
  });

  io.on('connection', (socket) => {
    const uid = socket.userId;
    socket.join(`user:${uid}`);
    onlineCounts.set(uid, (onlineCounts.get(uid) ?? 0) + 1);
    io.emit('presence:list', getOnlineUserIds());

    socket.on('chat:typing', ({ to, typing } = {}) => {
      if (typeof to === 'string' && to) {
        io.to(`user:${to}`).emit('chat:typing', { from: uid, typing: Boolean(typing) });
      }
    });

    socket.on('disconnect', () => {
      const nextCount = (onlineCounts.get(uid) ?? 1) - 1;
      if (nextCount <= 0) onlineCounts.delete(uid);
      else onlineCounts.set(uid, nextCount);
      io?.emit('presence:list', getOnlineUserIds());
    });
  });

  return io;
}

/** Notify specific users (or everyone if omitted) to refetch latest MongoDB state in real time. */
export function emitSync(userIds) {
  if (!io) return;
  if (Array.isArray(userIds) && userIds.length > 0) {
    for (const uid of new Set(userIds)) {
      io.to(`user:${uid}`).emit('state:sync', { ts: Date.now() });
    }
  } else {
    io.emit('state:sync', { ts: Date.now() });
  }
}

export function closeRealtime() {
  if (io) {
    io.close();
    io = null;
    onlineCounts.clear();
  }
}
