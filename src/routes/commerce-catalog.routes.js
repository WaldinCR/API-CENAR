
import { Router } from "express";

import validateMiddleware from "../middlewares/validate.middleware.js";
import commerceCatalogController from "../controllers/commerce-catalog.controller.js";
import {
    authenticate,
    requireRole
} from "../middleware/authMiddleware.js";
import { ROLES } from "../models/index.model.js";

import {
    getCommerceTypesValidator,
    getCommercesValidator,
    getCommerceCatalogValidator
} from "../validators/commerce-catalog.validator.js";

const router = Router();

// Se monta en /api, por eso la autenticación va en cada ruta y no con router.use.
const clientOnly = [authenticate, requireRole(ROLES.CLIENT)];

/**
 * @swagger
 * tags:
 *   name: Commerce Catalog
 *   description: Catálogo de comercios para clientes
 */

/**
 * @swagger
 * /api/commerce-types:
 *   get:
 *     summary: Obtener tipos de comercio activos
 *     tags: [Commerce Catalog]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *       - in: query
 *         name: sortDirection
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *     responses:
 *       200:
 *         description: Tipos de comercio obtenidos
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Acceso denegado
 */
router.get(
    "/commerce-types",
    ...clientOnly,
    getCommerceTypesValidator,
    validateMiddleware,
    commerceCatalogController.getCommerceTypes
);

/**
 * @swagger
 * /api/commerce:
 *   get:
 *     summary: Obtener comercios activos
 *     tags: [Commerce Catalog]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: commerceTypeId
 *         schema:
 *           type: string
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *       - in: query
 *         name: sortDirection
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *     responses:
 *       200:
 *         description: Comercios obtenidos
 *       400:
 *         description: Parámetros inválidos
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Acceso denegado
 */
router.get(
    "/commerce",
    ...clientOnly,
    getCommercesValidator,
    validateMiddleware,
    commerceCatalogController.getCommerces
);

/**
 * @swagger
 * /api/commerce/{commerceId}/catalog:
 *   get:
 *     summary: Obtener catálogo de un comercio
 *     tags: [Commerce Catalog]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: commerceId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Catálogo obtenido
 *       404:
 *         description: Comercio no encontrado
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Acceso denegado
 */
router.get(
    "/commerce/:commerceId/catalog",
    ...clientOnly,
    getCommerceCatalogValidator,
    validateMiddleware,
    commerceCatalogController.getCatalog
);

export default router;
