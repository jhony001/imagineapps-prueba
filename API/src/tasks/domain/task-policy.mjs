import { HttpError } from '../../shared/http-error.mjs';

export const statuses = Object.freeze(['pending', 'progress', 'done']);
export const isObjectId = value => typeof value === 'string' && /^[a-f\d]{24}$/i.test(value);
const fields = new Set(['title', 'description', 'status', 'users']);

function fail(message) { throw new HttpError(400, message); }

export function taskId(value) {
    if (!isObjectId(value)) fail('Invalid task id');
    return value.toLowerCase();
}

export function participantIds(task) {
    const ids = [task.createdBy, ...(task.users || [])].filter(Boolean)
        .map(user => String(user._id ?? user));
    return [...new Set(ids)];
}

export function accessFilter(userId) {
    if (!isObjectId(userId)) fail('Invalid user id');
    return { $or: [{ createdBy: userId }, { users: userId }] };
}

export function taskFilter(userId, id) {
    return { _id: taskId(id), ...accessFilter(userId) };
}

export function normalizeTask(body, { partial = false } = {}) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) fail('Expected a JSON object');
    if (Object.keys(body).some(key => !fields.has(key))) fail('Unknown task field');
    const output = {};
    for (const [field, max] of [['title', 200], ['description', 4000]]) {
        if (Object.hasOwn(body, field)) {
            if (typeof body[field] !== 'string' || !body[field].trim() ||
                body[field].trim().length > max) fail(`Invalid ${field}`);
            output[field] = body[field].trim();
        } else if (!partial) fail(`Missing ${field}`);
    }
    if (Object.hasOwn(body, 'status')) {
        if (!statuses.includes(body.status)) fail('Invalid status');
        output.status = body.status;
    } else if (!partial) output.status = 'pending';
    if (Object.hasOwn(body, 'users')) {
        if (!Array.isArray(body.users) || body.users.length > 50 ||
            !body.users.every(isObjectId)) fail('Invalid users');
        output.users = [...new Set(body.users.map(id => id.toLowerCase()))];
    } else if (!partial) output.users = [];
    if (partial && Object.keys(output).length === 0) fail('No task fields to update');
    return output;
}

export function normalizeStatus(body) {
    if (!body || Object.keys(body).length !== 1 || !statuses.includes(body.status)) fail('Invalid status');
    return { status: body.status };
}

export function normalizeQuery(query) {
    if (Object.keys(query).some(key => key !== 'status')) fail('Unknown query filter');
    if (Object.hasOwn(query, 'status')) {
        if (!statuses.includes(query.status)) fail('Invalid status');
        return { status: query.status };
    }
    return {};
}
