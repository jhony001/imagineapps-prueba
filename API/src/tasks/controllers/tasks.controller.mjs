import { tasksService } from "../services/tasks.service.mjs";
import {io} from "../../io.mjs";

export const tasksController = {
    async CreateTask(req, res) {
        const taskData = req.body;

        const [error, task] = await tasksService.CreateTask(taskData);
        if (error) {
            return res.status(500).json({ error: error.message });
        }

        _NotifyTaskCreated(task.users.map(user => String(user._id)), task).then();
        return res.status(201).json(task);
    },

    async GetTasks(req, res) {
        const query = req.query;

        const [error, tasks] = await tasksService.GetTasks(query);
        if (error) {
            return res.status(500).json({ error: error.message });
        }

        return res.status(200).json(tasks);
    },

    async UpdateTask(req, res) {
        const { id } = req.params;
        const updateData = req.body;

        const [error, updatedTask] = await tasksService.UpdateTask(id, updateData);
        if (error) {
            if (error.message === "Task not found") {
                return res.status(404).json({ error: "Task not found" });
            }
            return res.status(500).json({ error: error.message });
        }

        _NotifyTaskUpdated(updatedTask.users.map(user => String(user._id)), updatedTask).then();
        return res.status(200).json(updatedTask);
    },

    async DeleteTask(req, res) {
        const { id } = req.params;

        const [error, deletedTask] = await tasksService.DeleteTask(id);
        if (error) {
            if (error.message === "Task not found") {
                return res.status(404).json({ error: "Task not found" });
            }
            return res.status(500).json({ error: error.message });
        }

        _NotifyTaskDeleted(deletedTask.users.map(user => String(user._id)), deletedTask).then();
        return res.status(200).json(deletedTask);
    },

    async UpdateTaskStatus(req, res) {
        const { id } = req.params;
        const { status } = req.body;

        const [error, updatedTask] = await tasksService.UpdateTaskStatus(id, status);
        if (error) {
            if (error.message === "Task not found") {
                return res.status(404).json({ error: "Task not found" });
            }
            return res.status(500).json({ error: error.message });
        }

        _NotifyTasksStatusUpdated(updatedTask.users.map(user => String(user._id)), updatedTask).then();
        return res.status(200).json(updatedTask);
    }
};

async function _NotifyTasksStatusUpdated(users, task) {
    const eventData = {taskId: task._id, status: task.status};
    io.in(users).emit('task-status-updated', eventData);
}

async function _NotifyTaskUpdated(users, task) {
    io.in(users).emit('task-updated', task);
}

async function _NotifyTaskCreated(users, task) {
    io.in(users).emit('task-created', task);
}

async function _NotifyTaskDeleted(users, task) {
    io.in(users).emit('task-deleted', task);
}