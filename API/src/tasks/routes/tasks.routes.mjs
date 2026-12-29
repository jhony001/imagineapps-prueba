import express from "express";
import { tasksController } from "../controllers/tasks.controller.mjs";
import { authMiddleware } from '../../auth/middlewares/auth.middleware.mjs';
import { asyncHandler } from '../../shared/http-error.mjs';

const router = express.Router();
router.use(authMiddleware);

/**
 * @swagger
 * tags:
 *   name: Tasks
 *   description: Endpoints para gestionar tareas
 */

/**
 * @swagger
 * /tasks:
 *   post:
 *     summary: Crear una nueva tarea
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *             properties:
 *               title:
 *                 type: string
 *                 description: Título de la tarea
 *               description:
 *                 type: string
 *                 description: Descripción de la tarea
 *               users:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: IDs de usuarios asignados; el creador se obtiene del JWT
 *     responses:
 *       201:
 *         description: Tarea creada exitosamente
 *       400:
 *         description: Datos inválidos
 */
router.post("/", asyncHandler(tasksController.CreateTask));

/**
 * @swagger
 * /tasks:
 *   get:
 *     summary: Obtener una lista de las tareas
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de tareas obtenida exitosamente
 *       401:
 *         description: No autorizado
 */
router.get("/", asyncHandler(tasksController.GetTasks));

/**
 * @swagger
 * /tasks/{id}:
 *   put:
 *     summary: Actualizar una tarea existente
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la tarea
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 description: Nuevo título de la tarea
 *               description:
 *                 type: string
 *                 description: Nueva descripción
 *               status:
 *                 type: string
 *                 description: Nuevo estado de la tarea
 *               users:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: IDs de los usuarios vinculados
 *     responses:
 *       200:
 *         description: Tarea actualizada exitosamente
 *       404:
 *         description: No se encontró la tarea
 */
router.put("/:id", asyncHandler(tasksController.UpdateTask));

/**
 * @swagger
 * /tasks/{id}:
 *   delete:
 *     summary: Eliminar una tarea
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la tarea
 *     responses:
 *       200:
 *         description: Tarea eliminada exitosamente
 *       404:
 *         description: Tarea no encontrada
 */
router.delete("/:id", asyncHandler(tasksController.DeleteTask));

/**
 * @swagger
 * /tasks/{id}/status:
 *   patch:
 *     summary: Actualizar el estado de una tarea
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: ID de la tarea
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 description: Nuevo estado de la tarea
 *     responses:
 *       200:
 *         description: Estado actualizado exitosamente
 *       404:
 *         description: No se encontró la tarea
 */
router.patch("/:id/status", asyncHandler(tasksController.UpdateTaskStatus));

export default router;
