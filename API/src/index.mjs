import * as http from "node:http";
import { app } from "./app.mjs";
import dotenv from "dotenv";
import { io } from './io.mjs';
import { CreateDBConnection } from "./db-connection/db.connection.mjs";
dotenv.config();

export const server = http.createServer(app);
io.attach(server);

CreateDBConnection(process.env.DB_CONNECTIONSTRING).then(() => {
    server.listen(process.env.PORT, process.env.HOST, () => {
        console.log("Server running on port ".concat(process.env.PORT));
    });
});