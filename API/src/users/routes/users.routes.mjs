import { Router } from "express";
import { usersController } from '../controllers/users.controller.mjs';
import { authMiddleware, validateAuthHeader } from "../../tasks/middlewares/validation.middlewares.mjs";
import { validate } from "../../auth/middlewares/validation.middlewares.mjs";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: Endpoints relacionados con los usuarios
 */

/**
 * @swagger
 * /users:
 *   get:
 *     summary: Obtener todos los usuarios
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de usuarios
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                     description: ID del usuario
 *                   name:
 *                     type: string
 *                     description: Nombre del usuario
 *                   email:
 *                     type: string
 *                     description: Email del usuario
 *       401:
 *         description: No autorizado
 */
router.get('/users', validateAuthHeader, authMiddleware, validate, usersController.GetUsers);

export default router;