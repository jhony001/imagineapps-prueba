import express from 'express';
import cors from 'cors';
import swaggerJsDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import authRoutes from './auth/routes/auth.routes.mjs';
import tasksRoutes from './tasks/routes/tasks.routes.mjs';
import usersRoutes from './users/routes/users.routes.mjs';
import { swaggerOptions } from './swagger-config.mjs';
import { errorHandler } from './shared/http-error.mjs';

export const app = express();
app.disable('x-powered-by');
app.use(cors({ origin: process.env.CORS_ORIGINS?.split(',').map(v => v.trim()) || '*' }));
app.use(express.json({ limit: '100kb' }));

app.get('/health', (_req, res) => res.json({ status: 'ok' }));
const swaggerSpec = swaggerJsDoc(swaggerOptions);
app.get('/api-docs.json', (_req, res) => res.json(swaggerSpec));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/auth', authRoutes);
// Compatibility aliases for the original Flutter app; canonical routes match OpenAPI.
app.use('/tasks/tasks', tasksRoutes);
app.use('/tasks', tasksRoutes);
app.use('/users/users', usersRoutes);
app.use('/users', usersRoutes);
app.use((_req, res) => res.status(404).json({ error: 'Route not found' }));
app.use(errorHandler);
