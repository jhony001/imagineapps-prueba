import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { jwtService, readToken } from '../../src/auth/services/jwt.service.mjs';
import { User } from '../../src/auth/models/user.model.mjs';

process.env.JWT_SECRET = 'test-only-secret-not-used-outside-this-process';
const id = '507f1f77bcf86cd799439011';

test('canonical bearer and previous raw token are supported', () => {
    const token = jwtService.createToken({ id });
    for (const header of [token, `Bearer ${token}`]) {
        const [error, claims] = jwtService.verifyToken(header);
        assert.equal(error, null);
        assert.equal(claims.id, id);
    }
    assert.equal(readToken('Basic abc'), null);
});

test('expired, wrong signature, wrong algorithm and invalid claims are rejected', () => {
    const values = [
        jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: -1 }),
        jwt.sign({ id }, 'a-different-signing-key-not-used-by-the-api', { expiresIn: '1h' }),
        jwt.sign({ id }, process.env.JWT_SECRET, { algorithm: 'HS384', expiresIn: '1h' }),
        jwt.sign({ id: 'bad-id' }, process.env.JWT_SECRET, { expiresIn: '1h' }),
        jwt.sign({ id }, process.env.JWT_SECRET),
        undefined,
    ];
    for (const value of values) assert.ok(jwtService.verifyToken(value)[0]);
});

test('password field is excluded from model projections and serialized responses', () => {
    assert.equal(User.schema.path('password').options.select, false);
    const user = new User({ email: 'example@example.test', password: 'test-only' });
    assert.equal(user.toJSON().password, undefined);
});
