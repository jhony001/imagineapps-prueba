import 'dotenv/config';
import { createServer } from 'node:http';
import mongoose from 'mongoose';
import { app } from './app.mjs';
import { io } from './io.mjs';
import { CreateDBConnection } from './db-connection/db.connection.mjs';

const { DB_CONNECTIONSTRING, JWT_SECRET, HOST = '127.0.0.1', PORT = '3000' } = process.env;
if (!DB_CONNECTIONSTRING || !JWT_SECRET || JWT_SECRET.length < 32) {
    console.error('Configure DB_CONNECTIONSTRING and JWT_SECRET (at least 32 characters).');
    process.exit(1);
}

const port = Number(PORT);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
    console.error('PORT must be a valid TCP port.');
    process.exit(1);
}

export const server = createServer(app);
io.attach(server);

try {
    await CreateDBConnection(DB_CONNECTIONSTRING);
    server.listen(port, HOST, () => console.log(`Server running on port ${port}`));
} catch (error) {
    console.error('Unable to connect to MongoDB:', error.name);
    process.exit(1);
}

let stopping = false;
async function shutdown() {
    if (stopping) return;
    stopping = true;
    // Socket.IO closes the attached HTTP server.
    await new Promise(resolve => io.close(resolve));
    await mongoose.disconnect();
}
process.once('SIGTERM', shutdown);
process.once('SIGINT', shutdown);
