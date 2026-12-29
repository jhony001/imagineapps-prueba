import { Router } from 'express';
import { authController } from "../controllers/auth.controller.mjs";
import { validate, validateEmail, validatePassword, validateNewPassword } from "../middlewares/validation.middlewares.mjs";

import { asyncHandler } from "../../shared/http-error.mjs";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Endpoints relacionados con la autenticación de usuarios
 */

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Iniciar sesión
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 description: Email del usuario
 *               password:
 *                 type: string
 *                 description: Contraseña del usuario
 *     responses:
 *       200:
 *         description: Inicio de sesión exitoso
 *       401:
 *         description: Usuario o contraseña incorrectos
 */
router.post('/login', validateEmail, validatePassword, validate, asyncHandler(authController.SignIn));

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Registrar un nuevo usuario
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 description: Email del usuario
 *               password:
 *                 type: string
 *                 description: Contraseña del usuario
 *     responses:
 *       201:
 *         description: Usuario creado exitosamente
 *       400:
 *         description: Error al registrar un nuevo usuario
 */
router.post('/register', validateEmail, validateNewPassword, validate, asyncHandler(authController.SignUp));

export default router;
