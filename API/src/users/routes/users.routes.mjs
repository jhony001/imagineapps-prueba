import { Router } from "express";
import { usersController } from '../controllers/users.controller.mjs';
import { authMiddleware } from '../../auth/middlewares/auth.middleware.mjs';
import { asyncHandler } from '../../shared/http-error.mjs';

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
 *                   email:
 *                     type: string
 *                     description: Email del usuario
 *       401:
 *         description: No autorizado
 */
router.get('/', authMiddleware, asyncHandler(usersController.GetUsers));

export default router;
