import { User } from '../models/user.model.mjs';

export const authService = {

    async SinIn(email, password) {
        const user = await User.findOne({ email });
        if (!user) {
            return [new Error("Usuario no encontrado."), null];
        }

        if (!user.isValidPassword(password)) {
            return [new Error("Password erroneo"), null];
        }

        delete user.password;
        return [null, user];
    },

    async SignUp(email, password) {
        try {
            const user = new User({ email, password });
            await user.save();
            delete user.password;
            return [null, user];
        } catch (error) {
            return [error, null];
        }
    },

};