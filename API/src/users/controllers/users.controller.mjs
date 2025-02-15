import { usersService } from '../services/users.service.mjs';

export const usersController = {
    async GetUsers(req, res) {
        const [error, users] = await usersService.GetUsers();

        if (error) {
            return res.status(500).json({ error: error.message });
        }

        return res.status(200).json(users);
    }
};
