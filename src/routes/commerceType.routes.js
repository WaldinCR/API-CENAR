
import { Router } from "express";
import commerceTypeController from "../controllers/commerceType.controller.js";
import validateMiddleware from "../middlewares/validate.middleware.js";
import { single } from "../middleware/uploadMiddleware.js";

import {
    commerceTypeIdValidator,
    createCommerceTypeValidator,
    updateCommerceTypeValidator,
    listCommerceTypesValidator
} from "../validators/commerceType.validator.js";

import {
    authenticate,
    requireRole
} from "../middleware/authMiddleware.js";

import { ROLES } from "../models/index.model.js";

const router = Router();

router.use(
    authenticate,
    requireRole(ROLES.ADMIN)
);

/**
 * @swagger
 * tags:
 *   name: Admin Commerce Types
 *   description: Administración de tipos de comercio (rol Admin)
 */

/**
 * @swagger
 * /api/admin/commerce-types:
 *   get:
 *     summary: Listar tipos de comercio con su cantidad de comercios
 *     tags: [Admin Commerce Types]
 *     security:
 *       - bearerAuth: []
 *     parameters:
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
 *           enum: [name, createdAt]
 *       - in: query
 *         name: sortDirection
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *     responses:
 *       200:
 *         description: Listado paginado (incluye commerceCount)
 *       400:
 *         description: Parámetros inválidos
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Solo rol Admin
 */
router.get(
    "/",
    listCommerceTypesValidator,
    validateMiddleware,
    commerceTypeController.getAll
);

/**
 * @swagger
 * /api/admin/commerce-types/{id}:
 *   get:
 *     summary: Obtener un tipo de comercio
 *     tags: [Admin Commerce Types]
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
 *         description: Tipo encontrado (incluye commerceCount)
 *       400:
 *         description: ID inválido
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Solo rol Admin
 *       404:
 *         description: No existe
 */
router.get(
    "/:id",
    commerceTypeIdValidator,
    validateMiddleware,
    commerceTypeController.getById
);

/**
 * @swagger
 * /api/admin/commerce-types:
 *   post:
 *     summary: Crear un tipo de comercio
 *     tags: [Admin Commerce Types]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [name, icon]
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               icon:
 *                 type: string
 *                 format: binary
 *                 description: JPG, PNG o WEBP, máximo 5 MB
 *     responses:
 *       201:
 *         description: Tipo creado
 *       400:
 *         description: Datos inválidos o falta el icono
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Solo rol Admin
 *       409:
 *         description: Ya existe un tipo con ese nombre
 *       413:
 *         description: Icono mayor de 5 MB
 *       415:
 *         description: Formato de imagen no permitido
 */
router.post(
    "/",
    single("icon"),
    createCommerceTypeValidator,
    validateMiddleware,
    commerceTypeController.create
);

/**
 * @swagger
 * /api/admin/commerce-types/{id}:
 *   put:
 *     summary: Editar un tipo de comercio
 *     description: El icono es opcional. Si no se envía, se conserva el actual.
 *     tags: [Admin Commerce Types]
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
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               icon:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Tipo actualizado
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Solo rol Admin
 *       404:
 *         description: No existe
 *       409:
 *         description: Nombre duplicado
 *       413:
 *         description: Icono mayor de 5 MB
 *       415:
 *         description: Formato de imagen no permitido
 */
router.put(
    "/:id",
    single("icon"),
    updateCommerceTypeValidator,
    validateMiddleware,
    commerceTypeController.update
);

/**
 * @swagger
 * /api/admin/commerce-types/{id}:
 *   delete:
 *     summary: Eliminar un tipo de comercio en cascada
 *     description: |
 *       Borrado físico. También elimina sus comercios, los usuarios Commerce de esos comercios,
 *       sus categorías, productos, pedidos y favoritos, y las imágenes de todo eso.
 *       Los deliveries con un pedido en curso de esos comercios quedan disponibles.
 *       El tipo se borra al final: si la operación falla a mitad, repetir el DELETE la completa.
 *     tags: [Admin Commerce Types]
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
 *         description: Eliminado; data.deleted indica cuántos registros se borraron de cada tipo
 *       400:
 *         description: ID inválido
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Solo rol Admin
 *       404:
 *         description: No existe
 */
router.delete(
    "/:id",
    commerceTypeIdValidator,
    validateMiddleware,
    commerceTypeController.delete
);

export default router;
