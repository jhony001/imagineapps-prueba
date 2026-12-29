import jwt from 'jsonwebtoken';

const objectIdPattern = /^[a-f\d]{24}$/i;

export function readToken(value) {
    if (typeof value !== 'string') return null;
    const parts = value.trim().split(/\s+/);
    if (parts.length === 1 && parts[0]) return parts[0]; // legacy mobile clients
    if (parts.length === 2 && /^Bearer$/i.test(parts[0])) return parts[1];
    return null;
}

export const jwtService = {
    createToken(payload, expiresIn = '10h') {
        return jwt.sign(payload, process.env.JWT_SECRET, { algorithm: 'HS256', expiresIn });
    },

    verifyToken(value) {
        try {
            const token = readToken(value);
            if (!token) throw new Error('Missing token');
            const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
            if (!decoded || typeof decoded.id !== 'string' ||
                !objectIdPattern.test(decoded.id) || typeof decoded.exp !== 'number') {
                throw new Error('Invalid token claims');
            }
            return [null, { ...decoded, id: decoded.id.toLowerCase() }];
        } catch (error) {
            return [error, null];
        }
    },
};
