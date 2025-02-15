import { body, header, validationResult } from 'express-validator';
import { jwtService } from '../../auth/services/jwt.service.mjs';

export const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({ error: 'No token provided' });
    }

    const [error, decoded] = jwtService.verifyToken(authHeader);

    if (error) {
        return res.status(401).json({ error: 'Invalid or expired token' });
    }

    req.user = decoded;
    next();
};

export const validateTitle = body('title')
    .isString()
    .notEmpty();

export const validateDescription = body('description')
    .isString()
    .notEmpty();

export const validateStatus = body('status')
    .isString()
    .notEmpty()
    .isIn(['pending', 'progress', 'done']);

export const validateUsers = body('users')
    .isArray({min: 1});

export const validateAuthHeader = header('Authorization')
    .exists()
    .notEmpty()
    .isJWT();

export const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    next();
};