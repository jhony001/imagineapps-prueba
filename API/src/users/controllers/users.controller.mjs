import { usersService } from '../services/users.service.mjs';

export const usersController = {
    async GetUsers(req, res) {
        return res.status(200).json(await usersService.GetUsers());
    },
};
