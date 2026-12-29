import { tasksService } from '../services/tasks.service.mjs';
import { notifyTask } from '../../io.mjs';
import { HttpError } from '../../shared/http-error.mjs';
import { normalizeTask, normalizeQuery, normalizeStatus, participantIds } from '../domain/task-policy.mjs';

function requireTask(task) {
    if (!task) throw new HttpError(404, 'Task not found');
    return task;
}

async function update(req, res, data, event) {
    const result = requireTask(await tasksService.UpdateTask(req.user.id, req.params.id, data));
    const recipients = [...result.previousParticipants, ...participantIds(result.task)];
    // Removed users receive only an invalidation; the REST endpoint will no longer return the task.
    notifyTask(event, recipients, result.task._id);
    return res.status(200).json(result.task);
}

export const tasksController = {
    async CreateTask(req, res) {
        const task = await tasksService.CreateTask(req.user.id, normalizeTask(req.body));
        notifyTask('task-created', participantIds(task), task._id);
        return res.status(201).json(task);
    },
    async GetTasks(req, res) {
        return res.json(await tasksService.GetTasks(req.user.id, normalizeQuery(req.query)));
    },
    async UpdateTask(req, res) {
        return update(req, res, normalizeTask(req.body, { partial: true }), 'task-updated');
    },
    async DeleteTask(req, res) {
        const task = requireTask(await tasksService.DeleteTask(req.user.id, req.params.id));
        notifyTask('task-deleted', participantIds(task), task._id);
        return res.json(task);
    },
    async UpdateTaskStatus(req, res) {
        return update(req, res, normalizeStatus(req.body), 'task-status-updated');
    },
};
