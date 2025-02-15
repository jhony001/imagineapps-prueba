import { authService } from "../services/auth.service.mjs";
import { jwtService } from "../services/jwt.service.mjs";

export const authController = {

    async SignIn(req, res) {
        const { email, password } = req.body;

        const [error, user] = await authService.SinIn(email, password);
        if (error) {
            return res.status(401).json({
                message: "Email or password is incorrect"
            });
        }

        const tokenPayload = {id: user._id, email: user.email};
        const token = jwtService.createToken(tokenPayload);
        return res.status(200).json({
            message: 'User logged in successfully',
            id: user._id,
            email: user.email,
            token
        });
    },

    async SignUp(req, res) {
        const { email, password } = req.body;

        const [error, user] = await authService.SignUp(email, password);
        if (error) {
            return res.status(400).json({
                message: error.message
            });
        }

        const tokenPayload = {id: user._id, email: user.email};
        const token = jwtService.createToken(tokenPayload);
        return res.status(201).json({
            message: 'User created successfully',
            id: user._id,
            email: user.email,
            token
        });

    }

};