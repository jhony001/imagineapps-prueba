import { User } from '../../auth/models/user.model.mjs';

export const usersService = {
    async GetUsers() {
        // Explicit allowlist: never return password hashes or other private fields.
        return User.find({}).select('_id email').sort({ email: 1 }).lean();
    },
};
