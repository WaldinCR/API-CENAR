
import { Router } from "express";
import addressController from "../controllers/address.controller.js";
import validateMiddleware from "../middlewares/validate.middleware.js";

import {
    listAddressesValidator,
    addressIdValidator,
    createAddressValidator,
    updateAddressValidator
} from "../validators/address.validator.js";

import {
    authenticate,
    requireRole
} from "../middleware/authMiddleware.js";

import { ROLES } from "../models/index.model.js"

const router = Router();

router.use(
    authenticate,
    requireRole(ROLES.CLIENT)
);

// GET /api/addresses
router.get(
    "/",
    listAddressesValidator,
    validateMiddleware,
    addressController.getAll
);
/**
 * @swagger
 * /api/addresses:
 *   get:
 *     summary: Obtener todas las direcciones del cliente autenticado
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: city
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
 *           enum: [label, city, createdAt]
 *       - in: query
 *         name: sortDirection
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *     responses:
 *       200:
 *         description: Listado paginado de direcciones
 *       400:
 *         description: Parámetros inválidos
 *       401:
 *         description: No autenticado
 *       403:
 *         description: No tiene permisos de cliente
 */
// GET /api/addresses/:id
router.get(
    "/:id",
    addressIdValidator,
    validateMiddleware,
    addressController.getById
);
/**
 * @swagger
 * /api/addresses/{id}:
 *   get:
 *     summary: Obtener una dirección por ID
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Dirección encontrada
 *       400:
 *         description: ID inválido
 *       401:
 *         description: No autenticado
 *       404:
 *         description: Dirección no encontrada
 */
// POST /api/addresses
router.post(
    "/",
    createAddressValidator,
    validateMiddleware,
    addressController.create
);
/**
 * @swagger
 * /api/addresses:
 *   post:
 *     summary: Crear una dirección
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - label
 *               - street
 *               - sector
 *               - city
 *               - reference
 *             properties:
 *               label:
 *                 type: string
 *                 example: Casa
 *               street:
 *                 type: string
 *                 example: Calle 27 #10
 *               sector:
 *                 type: string
 *                 example: Mirador Norte
 *               city:
 *                 type: string
 *                 example: Santo Domingo
 *               reference:
 *                 type: string
 *                 example: Apt 3B
 *     responses:
 *       201:
 *         description: Dirección creada
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autenticado
 */
// PUT /api/addresses/:id
router.put(
    "/:id",
    updateAddressValidator,
    validateMiddleware,
    addressController.update
);
/**
 * @swagger
 * /api/addresses/{id}:
 *   put:
 *     summary: Actualizar una dirección
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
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
 *               - label
 *               - street
 *               - sector
 *               - city
 *               - reference
 *             properties:
 *               label:
 *                 type: string
 *               street:
 *                 type: string
 *               sector:
 *                 type: string
 *               city:
 *                 type: string
 *               reference:
 *                 type: string
 *     responses:
 *       200:
 *         description: Dirección actualizada
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autenticado
 *       404:
 *         description: Dirección no encontrada
 */
// DELETE /api/addresses/:id
router.delete(
    "/:id",
    addressIdValidator,
    validateMiddleware,
    addressController.delete
);
/**
 * @swagger
 * /api/addresses/{id}:
 *   delete:
 *     summary: Eliminar una dirección
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Dirección eliminada
 *       400:
 *         description: ID inválido
 *       401:
 *         description: No autenticado
 *       404:
 *         description: Dirección no encontrada
 */
export default router;
