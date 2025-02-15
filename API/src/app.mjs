import express from 'express';
import cors from 'cors';
import swaggerJsDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

import authRoutes from './auth/routes/auth.routes.mjs';
import tasksRoutes from "./tasks/routes/tasks.routes.mjs";
import usersRoutes from "./users/routes/users.routes.mjs";

import { swaggerOptions } from './swagger-config.mjs';

export const app = express();

const swaggerSpec = swaggerJsDoc(swaggerOptions);

app.use(cors());
app.use(express.json());

// Documentación Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Rutas
app.use('/auth', authRoutes);
app.use('/tasks', tasksRoutes);
app.use('/users', usersRoutes);