import express from "express";
import { tasksController } from "../controllers/tasks.controller.mjs";
import {
    authMiddleware,
    validate,
    validateAuthHeader,
    validateDescription,
    validateStatus,
    validateTitle,
    validateUsers
} from "../middlewares/validation.middlewares.mjs";

const router = express.Router();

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
 *                 description: IDs de los usuarios asignados
 *     responses:
 *       201:
 *         description: Tarea creada exitosamente
 *       400:
 *         description: Datos inválidos
 */
router.post("/tasks", validateAuthHeader, validateTitle, validateDescription, validateStatus, validateUsers, authMiddleware, validate, tasksController.CreateTask);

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
router.get("/tasks", validateAuthHeader, authMiddleware, validate, tasksController.GetTasks);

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
router.put("/tasks/:id", validateAuthHeader, validateTitle, validateDescription, validateStatus, validateUsers, authMiddleware, validate, tasksController.UpdateTask);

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
router.delete("/tasks/:id", validateAuthHeader, authMiddleware, validate, tasksController.DeleteTask);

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
router.patch("/tasks/:id/status", validateAuthHeader, authMiddleware, validateStatus, validate, tasksController.UpdateTaskStatus);

export default router;