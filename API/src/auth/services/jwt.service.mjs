import jwt from 'jsonwebtoken';

export const jwtService = {

    createToken(payload, expiresIn = '10h') {
        return jwt.sign(payload, process.env.JWT_SECRET, {expiresIn});
    },

    verifyToken(token) {
        try {
            return [null, jwt.verify(token, process.env.JWT_SECRET)];
        } catch (error) {
            return [error, null];
        }
    }

}
