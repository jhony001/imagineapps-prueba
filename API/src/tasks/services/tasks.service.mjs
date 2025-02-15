import { Task } from "../models/tasks.model.mjs";

export const tasksService = {
    async CreateTask(taskData) {
        try {
            const task = new Task(taskData);
            await task.save();
            const createdTask = await Task.findById(task._id).populate('users', {email: 1});
            return [null, createdTask];
        } catch (error) {
            return [error, null];
        }
    },


    async GetTasks(query = {}) {
        try {
            const tasks = await Task.find(query).populate('users', {email: 1});
            return [null, tasks];
        } catch (error) {
            return [error, null];
        }
    },


    async UpdateTask(id, updateData) {
        try {
            const updatedTask = await Task.findByIdAndUpdate(id, updateData, {new: true}).populate('users', {email: 1});
            if (!updatedTask) {
                return [new Error('Task not found'), null];
            }
            return [null, updatedTask]
        } catch (error) {
            return [error, null];
        }
    },


    async DeleteTask(id) {
        try {
            const deletedTask = await Task.findByIdAndDelete(id).populate('users', {email: 1});
            if (!deletedTask) {
                return [new Error('Task not found'), null];
            }
            return [null, deletedTask]
        } catch (error) {
            return [error, null];
        }
    },

    async UpdateTaskStatus(id, status) {
        try {
            const updatedTask = await Task.findByIdAndUpdate(
                id,
                {status},
                {new: true}
            );

            if (!updatedTask) {
                return [new Error('Task not found'), null];
            }

            return [null, updatedTask];
        } catch (error) {
            return [error, null];
        }
    },
};

