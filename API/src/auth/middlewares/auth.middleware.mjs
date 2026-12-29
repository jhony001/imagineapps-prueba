import { jwtService } from '../services/jwt.service.mjs';

export function authMiddleware(req, res, next) {
    const [error, user] = jwtService.verifyToken(req.headers.authorization);
    if (error) return res.status(401).json({ error: 'Invalid or expired token' });
    req.user = user;
    next();
}
