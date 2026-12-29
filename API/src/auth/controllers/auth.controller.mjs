import { authService } from '../services/auth.service.mjs';
import { jwtService } from '../services/jwt.service.mjs';
import { HttpError } from '../../shared/http-error.mjs';

function responseBody(user, message) {
    const token = jwtService.createToken({ id: String(user._id), email: user.email });
    return { message, id: user._id, email: user.email, token };
}

export const authController = {
    async SignIn(req, res) {
        const { email, password } = req.body;
        const user = await authService.SignIn(email, password);
        if (!user) throw new HttpError(401, 'Email or password is incorrect');
        return res.status(200).json(responseBody(user, 'User logged in successfully'));
    },

    async SignUp(req, res) {
        const { email, password } = req.body;
        try {
            const user = await authService.SignUp(email, password);
            return res.status(201).json(responseBody(user, 'User created successfully'));
        } catch (error) {
            if (error.code === 11000) throw new HttpError(409, 'Unable to register this email');
            throw error;
        }
    },
};
