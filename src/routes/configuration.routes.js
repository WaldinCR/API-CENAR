
import { Router } from "express";

import configurationController from "../controllers/configuration.controller.js";

import validateMiddleware from "../middlewares/validate.middleware.js";

import {
    getConfigurationByKeyValidator,
    updateConfigurationValidator
} from "../validators/configuration.validator.js";

import {
    authenticate,
    requireRole
} from "../middleware/authMiddleware.js";

import { ROLES } from "../models/constants.model.js";



const router = Router();

router.use(
    authenticate,
    requireRole(ROLES.ADMIN)
);

/**
 * @swagger
 * tags:
 *   name: Configurations
 *   description: Administración de configuraciones del sistema
 */

/**
 * @swagger
 * /api/configurations:
 *   get:
 *     summary: Obtener todas las configuraciones
 *     tags: [Configurations]
 *     responses:
 *       200:
 *         description: Configuraciones obtenidas correctamente
 */
router.get(
    "/",
    configurationController.getAll
);

/**
 * @swagger
 * /api/configurations/{key}:
 *   get:
 *     summary: Obtener configuración por clave
 *     tags: [Configurations]
 *     parameters:
 *       - in: path
 *         name: key
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Configuración encontrada
 *       404:
 *         description: Configuración no encontrada
 */
router.get(
    "/:key",
    getConfigurationByKeyValidator,
    validateMiddleware,
    configurationController.getByKey
);

/**
 * @swagger
 * /api/configurations/{key}:
 *   put:
 *     summary: Actualizar configuración
 *     tags: [Configurations]
 *     parameters:
 *       - in: path
 *         name: key
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - value
 *             properties:
 *               value:
 *                 type: string
 *                 example: "18"
 *     responses:
 *       200:
 *         description: Configuración actualizada
 *       400:
 *         description: Datos inválidos
 *       404:
 *         description: Configuración no encontrada
 */
router.put(
    "/:key",
    updateConfigurationValidator,
    validateMiddleware,
    configurationController.update
);

export default router;
