import { Task } from '../models/tasks.model.mjs';
import { User } from '../../auth/models/user.model.mjs';
import { HttpError } from '../../shared/http-error.mjs';
import { accessFilter, taskFilter, participantIds } from '../domain/task-policy.mjs';

async function validateAssignedUsers(users) {
    if (users?.length && await User.countDocuments({ _id: { $in: users } }) !== users.length) {
        throw new HttpError(400, 'One or more assigned users do not exist');
    }
}

export const tasksService = {
    async CreateTask(actorId, taskData) {
        await validateAssignedUsers(taskData.users);
        const task = await Task.create({ ...taskData, createdBy: actorId });
        return task.populate('users', 'email');
    },

    async GetTasks(actorId, query = {}) {
        return Task.find({ ...query, ...accessFilter(actorId) })
            .sort({ updatedAt: -1, _id: -1 }).populate('users', 'email');
    },

    async UpdateTask(actorId, id, updateData) {
        const filter = taskFilter(actorId, id);
        const previous = await Task.findOne(filter).select('createdBy users').lean();
        if (!previous) return null;
        await validateAssignedUsers(updateData.users);
        // Authorization is included in the atomic write filter, not just the pre-read.
        const task = await Task.findOneAndUpdate(filter, { $set: updateData }, {
            new: true, runValidators: true,
        }).populate('users', 'email');
        return task ? { task, previousParticipants: participantIds(previous) } : null;
    },

    async DeleteTask(actorId, id) {
        return Task.findOneAndDelete(taskFilter(actorId, id)).populate('users', 'email');
    },
};
