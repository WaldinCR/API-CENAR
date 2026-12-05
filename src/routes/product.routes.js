
import { Router } from "express";
import productController from "../controllers/product.controller.js";
import validateMiddleware from "../middlewares/validate.middleware.js";
import { single } from "../middleware/uploadMiddleware.js";

import {
    productIdValidator,
    createProductValidator,
    updateProductValidator,
    listProductsValidator
} from "../validators/product.validator.js";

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
 *   name: Products
 *   description: Productos del comercio autenticado
 */

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Listar los productos del comercio
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: categoryId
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
 *           enum: [name, price, createdAt]
 *       - in: query
 *         name: sortDirection
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *     responses:
 *       200:
 *         description: Listado paginado
 *       400:
 *         description: Parámetros inválidos
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Solo rol Commerce
 */
router.get(
    "/",
    listProductsValidator,
    validateMiddleware,
    productController.getAll
);

/**
 * @swagger
 * /api/products/{id}:
 *   get:
 *     summary: Obtener un producto propio
 *     tags: [Products]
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
 *         description: Producto encontrado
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
    productIdValidator,
    validateMiddleware,
    productController.getById
);

/**
 * @swagger
 * /api/products:
 *   post:
 *     summary: Crear un producto
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [name, description, price, categoryId, image]
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *               categoryId:
 *                 type: string
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: JPG, PNG o WEBP, máximo 5 MB
 *     responses:
 *       201:
 *         description: Producto creado
 *       400:
 *         description: Datos inválidos, falta la imagen o la categoría no es del comercio
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Solo rol Commerce
 *       413:
 *         description: Imagen mayor de 5 MB
 *       415:
 *         description: Formato de imagen no permitido
 */
router.post(
    "/",
    single("image"),
    createProductValidator,
    validateMiddleware,
    productController.create
);

/**
 * @swagger
 * /api/products/{id}:
 *   put:
 *     summary: Editar un producto propio
 *     description: La imagen es opcional. Si no se envía, se conserva la actual.
 *     tags: [Products]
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
 *             required: [name, description, price, categoryId]
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *               categoryId:
 *                 type: string
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Producto actualizado
 *       400:
 *         description: Datos inválidos o categoría ajena
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Solo rol Commerce
 *       404:
 *         description: No existe o es de otro comercio
 *       413:
 *         description: Imagen mayor de 5 MB
 *       415:
 *         description: Formato de imagen no permitido
 */
router.put(
    "/:id",
    single("image"),
    updateProductValidator,
    validateMiddleware,
    productController.update
);

/**
 * @swagger
 * /api/products/{id}:
 *   delete:
 *     summary: Eliminar un producto propio
 *     description: Los pedidos existentes no cambian, porque guardan nombre, precio e imagen del producto.
 *     tags: [Products]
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
 *         description: Producto eliminado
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
    productIdValidator,
    validateMiddleware,
    productController.delete
);

export default router;
