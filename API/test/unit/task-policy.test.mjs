import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeTask, normalizeQuery, normalizeStatus, participantIds, taskFilter } from '../../src/tasks/domain/task-policy.mjs';

const alice = '507f1f77bcf86cd799439011';
const bob = '507f1f77bcf86cd799439012';
const task = '507f1f77bcf86cd799439013';
const input = { title: '  Plan  ', description: '  Test  ', users: [bob, bob] };

test('create validates fields, trims strings and deduplicates users', () => {
    assert.deepEqual(normalizeTask(input), {
        title: 'Plan', description: 'Test', status: 'pending', users: [bob],
    });
});

test('create requires title and description and rejects unknown fields', () => {
    for (const data of [
        { title: 'x' }, { ...input, title: ' ' }, { ...input, createdBy: alice },
        { ...input, status: 'invalid' }, { ...input, users: ['invalid'] },
        { ...input, users: { $ne: null } }, { ...input, description: 'x'.repeat(4001) },
    ]) assert.throws(() => normalizeTask(data), { status: 400 });
});

test('partial update accepts only known fields and status patch is strict', () => {
    assert.deepEqual(normalizeTask({ title: 'New' }, { partial: true }), { title: 'New' });
    assert.deepEqual(normalizeStatus({ status: 'done' }), { status: 'done' });
    assert.throws(() => normalizeTask({}, { partial: true }), { status: 400 });
    assert.throws(() => normalizeStatus({ status: 'done', title: 'bad' }), { status: 400 });
});

test('query filters are allowlisted; object-operator inputs are rejected', () => {
    assert.deepEqual(normalizeQuery({ status: 'progress' }), { status: 'progress' });
    for (const value of [{ users: bob }, { status: { $ne: 'done' } }, { $or: [] }]) {
        assert.throws(() => normalizeQuery(value), { status: 400 });
    }
});

test('task writes are scoped to owner or participants in the database filter', () => {
    assert.deepEqual(taskFilter(alice, task), {
        _id: task, $or: [{ createdBy: alice }, { users: alice }],
    });
    assert.throws(() => taskFilter(alice, 'bad-id'), { status: 400 });
});

test('event recipients include creator and assigned users once, including legacy tasks', () => {
    assert.deepEqual(participantIds({ createdBy: alice, users: [{ _id: bob }, alice] }), [alice, bob]);
    assert.deepEqual(participantIds({ users: [bob] }), [bob]);
});
