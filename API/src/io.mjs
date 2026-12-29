import { Server } from 'socket.io';
import { jwtService } from './auth/services/jwt.service.mjs';

export const userRoom = id => `user:${id}`;

export const io = new Server({
    cors: { origin: process.env.CORS_ORIGINS?.split(',').map(v => v.trim()) || '*' },
});

io.use((socket, next) => {
    const [error, user] = jwtService.verifyToken(socket.handshake.auth?.token);
    if (error) return next(new Error('Unauthorized'));
    socket.data.user = user;
    next();
});

io.on('connection', socket => {
    // The client cannot select another user's room.
    socket.join(userRoom(socket.data.user.id));
    const expiresIn = Math.max(0, socket.data.user.exp * 1000 - Date.now());
    const expiry = setTimeout(() => socket.disconnect(true), expiresIn);
    expiry.unref?.();
    socket.once('disconnect', () => clearTimeout(expiry));
});

/** Minimal invalidation event; clients fetch authoritative, authorized data via REST. */
export function notifyTask(event, userIds, taskId) {
    const rooms = [...new Set(userIds)].filter(Boolean).map(userRoom);
    if (rooms.length) io.to(rooms).emit(event, { _id: String(taskId) });
}
