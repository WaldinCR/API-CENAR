
import { Router } from "express";

import FavoriteController from "../controllers/Favorite.controller.js";

import {
    authenticate,
    requireRole
} from "../middleware/authMiddleware.js";

import { ROLES } from "../models/index.model.js";

import {
    createFavoriteValidator,
    deleteFavoriteValidator,
    getFavoritesValidator
} from "../validators/Favorite.validator.js";

import validateMiddleware from "../middlewares/validate.middleware.js";

const router = Router();

// Todos los endpoints requieren JWT y rol Client.
router.use(
    authenticate,
    requireRole(ROLES.CLIENT)
);

// GET /api/favorites
router.get(
    "/",
    getFavoritesValidator,
    validateMiddleware,
    FavoriteController.getAll
);

/**
 * @swagger
 * /api/favorites:
 *   get:
 *     summary: Obtener los comercios favoritos del cliente autenticado
 *     tags: [Favorites]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Número de página
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Cantidad de favoritos por página
 *     responses:
 *       200:
 *         description: Favoritos obtenidos correctamente
 *       400:
 *         description: Parámetros de paginación inválidos
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No tiene permisos de cliente
 */

// POST /api/favorites
router.post(
    "/",
    createFavoriteValidator,
    validateMiddleware,
    FavoriteController.create
);

/**
 * @swagger
 * /api/favorites:
 *   post:
 *     summary: Agregar un comercio a favoritos
 *     tags: [Favorites]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - commerceId
 *             properties:
 *               commerceId:
 *                 type: string
 *                 description: ID del comercio que se desea agregar
 *                 example: 65f123456789abcdef123456
 *     responses:
 *       201:
 *         description: Comercio agregado a favoritos
 *       400:
 *         description: ID inválido o comercio inactivo
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No tiene permisos de cliente
 *       404:
 *         description: Comercio no encontrado
 *       409:
 *         description: El comercio ya está en favoritos
 */

// DELETE /api/favorites/:commerceId
router.delete(
    "/:commerceId",
    deleteFavoriteValidator,
    validateMiddleware,
    FavoriteController.delete
);

/**
 * @swagger
 * /api/favorites/{commerceId}:
 *   delete:
 *     summary: Eliminar un comercio de favoritos
 *     tags: [Favorites]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: commerceId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del comercio que se desea eliminar
 *         example: 65f123456789abcdef123456
 *     responses:
 *       204:
 *         description: Favorito eliminado correctamente
 *       400:
 *         description: ID inválido
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No tiene permisos de cliente
 *       404:
 *         description: Favorito no encontrado
 */

export default router;
