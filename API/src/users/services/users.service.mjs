import { User } from '../../auth/models/user.model.mjs';

export const usersService = {
    async GetUsers() {
        try {
            const users = await User.find({});
            return [null, users];
        } catch (error) {
            return [error, null];
        }
    }
}