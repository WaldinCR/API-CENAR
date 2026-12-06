
import { Router } from "express";
import categoryController from "../controllers/category.controller.js";
import validateMiddleware from "../middlewares/validate.middleware.js";

import {
    listCategoriesValidator,
    categoryIdValidator,
    createCategoryValidator,
    updateCategoryValidator
} from "../validators/category.validator.js";

import {
    authenticate,
    requireRole
} from "../middleware/authMiddleware.js";

import { ROLES } from "../models/index.model.js";

const router = Router();

router.use(
    authenticate,
    requireRole(ROLES.COMMERCE)
);

/**
 * @swagger
 * tags:
 *   name: Categories
 *   description: Categorías del comercio autenticado
 *
 * components:
 *   schemas:
 *     CategoryInput:
 *       type: object
 *       required: [name, description]
 *       properties:
 *         name:
 *           type: string
 *           example: Pizzas
 *         description:
 *           type: string
 *           example: Categoría de pizzas
 */

/**
 * @swagger
 * /api/categories:
 *   get:
 *     summary: Listar las categorías del comercio con su cantidad de productos
 *     tags: [Categories]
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
 *         description: Listado paginado (incluye productCount)
 *       400:
 *         description: Parámetros inválidos
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Solo rol Commerce
 */
router.get(
    "/",
    listCategoriesValidator,
    validateMiddleware,
    categoryController.getAll
);

/**
 * @swagger
 * /api/categories/{id}:
 *   get:
 *     summary: Obtener una categoría propia
 *     tags: [Categories]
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
 *         description: Categoría encontrada (incluye productCount)
 *       400:
 *         description: ID inválido
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Solo rol Commerce
 *       404:
 *         description: No existe o es de otro comercio
 */
router.get(
    "/:id",
    categoryIdValidator,
    validateMiddleware,
    categoryController.getById
);

/**
 * @swagger
 * /api/categories:
 *   post:
 *     summary: Crear una categoría
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CategoryInput'
 *     responses:
 *       201:
 *         description: Categoría creada
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Solo rol Commerce
 *       409:
 *         description: Ya existe una categoría con ese nombre en el comercio
 */
router.post(
    "/",
    createCategoryValidator,
    validateMiddleware,
    categoryController.create
);

/**
 * @swagger
 * /api/categories/{id}:
 *   put:
 *     summary: Editar una categoría propia
 *     tags: [Categories]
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
 *             $ref: '#/components/schemas/CategoryInput'
 *     responses:
 *       200:
 *         description: Categoría actualizada
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Solo rol Commerce
 *       404:
 *         description: No existe o es de otro comercio
 *       409:
 *         description: Nombre duplicado
 */
router.put(
    "/:id",
    updateCategoryValidator,
    validateMiddleware,
    categoryController.update
);

/**
 * @swagger
 * /api/categories/{id}:
 *   delete:
 *     summary: Eliminar una categoría propia y sus productos
 *     description: Los productos de la categoría se eliminan. Los pedidos no se tocan, porque guardan nombre, precio e imagen de cada producto.
 *     tags: [Categories]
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
 *         description: Categoría eliminada (devuelve deletedProducts)
 *       400:
 *         description: ID inválido
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Solo rol Commerce
 *       404:
 *         description: No existe o es de otro comercio
 */
router.delete(
    "/:id",
    categoryIdValidator,
    validateMiddleware,
    categoryController.delete
);

export default router;
