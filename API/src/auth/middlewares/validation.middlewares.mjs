import { body, validationResult } from 'express-validator';

export const validateEmail = body('email').isString().bail().trim().isEmail().isLength({ max: 254 });
const password = () => body('password').isString().bail()
    .custom(value => Buffer.byteLength(value, 'utf8') <= 72);
export const validatePassword = password().isLength({ min: 6 });
export const validateNewPassword = password().isLength({ min: 8 });

export function validate(req, res, next) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array().map(error => ({ field: error.path, message: error.msg })),
        });
    }
    next();
}
