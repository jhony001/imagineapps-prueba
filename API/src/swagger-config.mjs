import { fileURLToPath } from 'node:url';

export const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Task Management API',
            version: '1.0.0',
            description: 'Collaborative tasks with JWT and user-scoped access',
        },
        servers: [{ url: '/', description: 'Current API origin' }],
        components: {
            securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
        },
    },
    apis: [fileURLToPath(new URL('./**/*.routes.mjs', import.meta.url)).replaceAll('\\', '/')],
};
