import { before, after, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import mongoose from 'mongoose';
import { io as socketClient } from 'socket.io-client';
import { app } from '../../src/app.mjs';
import { io, userRoom } from '../../src/io.mjs';
import { User } from '../../src/auth/models/user.model.mjs';
import { Task } from '../../src/tasks/models/tasks.model.mjs';

process.env.JWT_SECRET = 'integration-test-only-secret-do-not-use-in-production';
const dbName = `tasks_ci_${randomUUID().replaceAll('-', '')}`;
const database = process.env.TEST_DB_CONNECTIONSTRING;
const password = 'fixture-password-123';
let server;
let base;
let alice, bob, carol;
const sockets = new Set();

async function request(method, path, token, body) {
    const response = await fetch(base + path, {
        method,
        headers: {
            ...(token ? { Authorization: token } : {}),
            ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
    return { status: response.status, data: await response.json() };
}

async function register(name) {
    const r = await request('POST', '/auth/register', null, {
        email: `${name}@example.test`, password,
    });
    assert.equal(r.status, 201, JSON.stringify(r.data));
    return r.data;
}

async function createTask(user, assigned = []) {
    const r = await request('POST', '/tasks', `Bearer ${user.token}`, {
        title: 'Task', description: 'Integration test fixture', users: assigned.map(u => u.id),
    });
    assert.equal(r.status, 201, JSON.stringify(r.data));
    return r.data;
}

before(async () => {
    if (!database) throw new Error('Set TEST_DB_CONNECTIONSTRING to an isolated test MongoDB server.');
    // Always use a fresh random database; do not clear or modify the URI's original database.
    await mongoose.connect(database, { dbName, serverSelectionTimeoutMS: 10000 });
    await Promise.all([User.init(), Task.init()]);
    server = createServer(app);
    io.attach(server);
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    base = `http://127.0.0.1:${server.address().port}`;
    alice = await register('alice');
    bob = await register('bob');
    carol = await register('carol');
});

after(async () => {
    for (const client of sockets) client.close();
    if (server?.listening) await new Promise(resolve => io.close(resolve));
    if (mongoose.connection.readyState === 1 && mongoose.connection.name === dbName) {
        await mongoose.connection.dropDatabase();
    }
    await mongoose.disconnect();
});

test('login, legacy auth compatibility, public user projection and secret handling', async () => {
    const login = await request('POST', '/auth/login', null, {
        email: alice.email, password,
    });
    assert.equal(login.status, 200);
    assert.ok(login.data.token);
    assert.equal(login.data.password, undefined);
    const wrong = await request('POST', '/auth/login', null, {
        email: alice.email, password: 'wrong-password',
    });
    assert.equal(wrong.status, 401);
    const list = await request('GET', '/users/users', alice.token);
    assert.equal(list.status, 200);
    assert.ok(list.data.length >= 3);
    for (const user of list.data) {
        assert.deepEqual(Object.keys(user).sort(), ['_id', 'email']);
    }
    const persisted = await User.findById(alice.id).select('+password');
    assert.notEqual(persisted.password, password);
    assert.equal(await persisted.isValidPassword(password), true);
    const duplicate = await request('POST', '/auth/register', null, {
        email: alice.email, password,
    });
    assert.equal(duplicate.status, 409);
    assert.equal((await request('GET', '/users', null)).status, 401);
});

test('creator and assigned users can read tasks, unrelated accounts cannot', async () => {
    const task = await createTask(alice, [bob]);
    assert.equal(task.createdBy, alice.id);
    for (const user of [alice, bob]) {
        const list = await request('GET', '/tasks/tasks', `Bearer ${user.token}`);
        assert.equal(list.status, 200);
        assert.ok(list.data.some(item => item._id === task._id));
    }
    const outsider = await request('GET', '/tasks', carol.token);
    assert.equal(outsider.status, 200);
    assert.ok(!outsider.data.some(item => item._id === task._id));
    for (const [method, suffix, data] of [
        ['PUT', '', { title: 'Changed' }],
        ['PATCH', '/status', { status: 'done' }],
        ['DELETE', '', undefined],
    ]) {
        const r = await request(method, `/tasks/${task._id}${suffix}`, carol.token, data);
        assert.equal(r.status, 404);
    }
    assert.equal((await request('GET', '/tasks', null)).status, 401);
    assert.equal((await Task.findById(task._id)).title, 'Task');
});

test('collaboration, membership changes, deletion and legacy task scoping', async () => {
    const task = await createTask(alice, [bob]);
    const progress = await request('PATCH', `/tasks/${task._id}/status`, bob.token, { status: 'progress' });
    assert.equal(progress.status, 200);
    assert.equal(progress.data.status, 'progress');
    const updated = await request('PUT', `/tasks/${task._id}`, alice.token, { users: [] });
    assert.equal(updated.status, 200);
    const bobTasks = await request('GET', '/tasks', bob.token);
    assert.ok(!bobTasks.data.some(item => item._id === task._id));
    assert.equal((await request('PUT', `/tasks/${task._id}`, bob.token, { title: 'No access' })).status, 404);
    assert.equal((await request('DELETE', `/tasks/${task._id}`, alice.token)).status, 200);
    assert.equal(await Task.findById(task._id), null);
    const legacy = await Task.create({ title: 'Legacy', description: 'Old record', users: [bob.id] });
    assert.equal((await request('PATCH', `/tasks/${legacy._id}/status`, alice.token, { status: 'done' })).status, 404);
    assert.equal((await request('PATCH', `/tasks/${legacy._id}/status`, bob.token, { status: 'done' })).status, 200);
});

test('bad ids, unknown fields, invalid filters and nonexistent assigned users are rejected', async () => {
    const valid = { title: 'Valid', description: 'Fixture' };
    assert.equal((await request('POST', '/tasks', alice.token, { ...valid, createdBy: carol.id })).status, 400);
    assert.equal((await request('POST', '/tasks', alice.token, { ...valid, users: ['507f1f77bcf86cd799439099'] })).status, 400);
    assert.equal((await request('PUT', '/tasks/not-an-id', alice.token, { title: 'x' })).status, 400);
    assert.equal((await request('GET', '/tasks?users=other', alice.token)).status, 400);
    assert.equal((await request('GET', '/tasks?status%5B%24ne%5D=done', alice.token)).status, 400);
});

function connect(token) {
    const client = socketClient(base, { transports: ['websocket'], auth: { token }, forceNew: true, reconnection: false, autoConnect: false });
    sockets.add(client);
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Socket handshake timed out')), 5000);
        client.once('connect', () => { clearTimeout(timer); resolve({ client }); });
        client.once('connect_error', error => { clearTimeout(timer); resolve({ client, error }); });
        client.connect();
    });
}

test('Socket.IO requires JWT, uses server-owned rooms and emits only task identifiers', async () => {
    const unauth = await connect('invalid');
    assert.ok(unauth.error);
    unauth.client.close();

    const authorized = await connect(alice.token);
    const outsider = await connect(carol.token);
    assert.ok(!authorized.error && !outsider.error);
    const a = authorized.client;
    const c = outsider.client;
    assert.ok(io.sockets.sockets.get(a.id).rooms.has(userRoom(alice.id)));
    assert.ok(!io.sockets.sockets.get(c.id).rooms.has(userRoom(alice.id)));
    // A legacy client-supplied room selection is intentionally ignored.
    c.emit('user-online', { userId: alice.id });
    let unexpected = false;
    c.on('task-created', () => { unexpected = true; });
    const event = new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Missing task event')), 5000);
        a.once('task-created', payload => { clearTimeout(timer); resolve(payload); });
    });
    const task = await createTask(alice);
    assert.deepEqual(await event, { _id: task._id });
    assert.ok(!io.sockets.sockets.get(c.id).rooms.has(userRoom(alice.id)));
    assert.equal(unexpected, false);
    a.close();
    c.close();
});
