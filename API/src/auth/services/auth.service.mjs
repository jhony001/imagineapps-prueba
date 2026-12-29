import { User } from '../models/user.model.mjs';

const publicUser = user => ({ _id: user._id, email: user.email });

export const authService = {
    async SignIn(email, password) {
        const user = await User.findOne({ email }).select('+password');
        if (!user || !await user.isValidPassword(password)) return null;
        return publicUser(user);
    },

    async SignUp(email, password) {
        const user = await User.create({ email, password });
        return publicUser(user);
    },
};
