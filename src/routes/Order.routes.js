
import { Router } from "express";

import orderController from "../controllers/Order.controller.js";
import {
    authenticate,
    requireRole
} from "../middleware/authMiddleware.js";

import validateMiddleware from "../middlewares/validate.middleware.js";

import { ROLES } from "../models/index.model.js";

import {
    createOrderValidator
} from "../validators/Order.validator.js";

const router = Router();

// Todas las rutas requieren autenticación
router.use(authenticate);

// ==========================================
// CLIENT
// ==========================================

/**
 * @swagger
 * tags:
 *   - name: Orders
 *     description: Pedidos de clientes, comercios y deliveries
 * /api/orders:
 *   post:
 *     tags: [Orders]
 *     summary: Crear un pedido (Client)
 *     description: Calcula subtotal (price * quantity), ITBIS vigente y total. Todos los productos deben ser del mismo comercio y la dirección del cliente autenticado. Se crea en estado Pending.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [addressId, items]
 *             properties:
 *               addressId:
 *                 type: string
 *               items:
 *                 type: array
 *                 minItems: 1
 *                 items:
 *                   type: object
 *                   required: [productId, quantity]
 *                   properties:
 *                     productId:
 *                       type: string
 *                     quantity:
 *                       type: integer
 *                       minimum: 1
 *           example:
 *             addressId: address-id
 *             items:
 *               - productId: product-1
 *                 quantity: 2
 *     responses:
 *       201:
 *         description: Pedido creado en estado Pending
 *       400:
 *         description: Datos inválidos o productos de comercios distintos
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Rol no autorizado
 *       404:
 *         description: Dirección, producto o comercio no encontrado
 */
// Crear pedido
router.post(
    "/",
    requireRole(ROLES.CLIENT),
    createOrderValidator,
    validateMiddleware,
    orderController.create
);

/**
 * @swagger
 * /api/orders/my-orders:
 *   get:
 *     tags: [Orders]
 *     summary: Listar mis pedidos (Client)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [Pending, InProgress, Completed]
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
 *           enum: [createdAt, total, status]
 *       - in: query
 *         name: sortDirection
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *     responses:
 *       200:
 *         description: OK
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Rol no autorizado
 */
// Listar pedidos del cliente
router.get(
    "/my-orders",
    requireRole(ROLES.CLIENT),
    orderController.getMyOrders
);

/**
 * @swagger
 * /api/orders/my-orders/{id}:
 *   get:
 *     tags: [Orders]
 *     summary: Detalle de un pedido propio (Client)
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
 *         description: OK
 *       404:
 *         description: Pedido no encontrado
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Rol no autorizado
 */
// Obtener detalle de un pedido del cliente
router.get(
    "/my-orders/:id",
    requireRole(ROLES.CLIENT),
    orderController.getMyOrderById
);

// ==========================================
// COMMERCE
// ==========================================

/**
 * @swagger
 * /api/orders/commerce:
 *   get:
 *     tags: [Orders]
 *     summary: Listar pedidos del comercio, del más reciente al más antiguo (Commerce)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [Pending, InProgress, Completed]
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
 *           enum: [createdAt, total, status]
 *       - in: query
 *         name: sortDirection
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *     responses:
 *       200:
 *         description: OK
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Rol no autorizado
 */
// Listar pedidos del comercio
router.get(
    "/commerce",
    requireRole(ROLES.COMMERCE),
    orderController.getCommerceOrders
);

/**
 * @swagger
 * /api/orders/commerce/{id}:
 *   get:
 *     tags: [Orders]
 *     summary: Detalle de un pedido del comercio (Commerce)
 *     description: Incluye canAssignDelivery = true cuando el pedido está Pending.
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
 *         description: OK
 *       404:
 *         description: Pedido no encontrado
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Rol no autorizado
 */
// Obtener detalle de un pedido del comercio
router.get(
    "/commerce/:id",
    requireRole(ROLES.COMMERCE),
    orderController.getCommerceOrderById
);

/**
 * @swagger
 * /api/orders/{id}/assign-delivery:
 *   patch:
 *     tags: [Orders]
 *     summary: Asignar automáticamente el primer delivery disponible (Commerce)
 *     description: El pedido pasa de Pending a InProgress y el delivery queda ocupado.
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
 *         description: OK
 *       400:
 *         description: El pedido no está Pending
 *       404:
 *         description: Pedido no encontrado
 *       409:
 *         description: No hay delivery disponible
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Rol no autorizado
 */
// Asignar delivery automáticamente
router.patch(
    "/:id/assign-delivery",
    requireRole(ROLES.COMMERCE),
    orderController.assignDelivery
);

// ==========================================
// DELIVERY
// ==========================================

/**
 * @swagger
 * /api/orders/delivery:
 *   get:
 *     tags: [Orders]
 *     summary: Listar pedidos asignados (Delivery)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [Pending, InProgress, Completed]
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
 *           enum: [createdAt, total, status, assignedAt]
 *       - in: query
 *         name: sortDirection
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *     responses:
 *       200:
 *         description: OK
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Rol no autorizado
 */
// Listar pedidos asignados al delivery
router.get(
    "/delivery",
    requireRole(ROLES.DELIVERY),
    orderController.getDeliveryOrders
);

/**
 * @swagger
 * /api/orders/delivery/{id}:
 *   get:
 *     tags: [Orders]
 *     summary: Detalle de un pedido asignado (Delivery)
 *     description: La dirección de entrega solo se incluye mientras el pedido está InProgress.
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
 *         description: OK
 *       404:
 *         description: Pedido no encontrado
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Rol no autorizado
 */
// Obtener detalle de un pedido asignado
router.get(
    "/delivery/:id",
    requireRole(ROLES.DELIVERY),
    orderController.getDeliveryOrderById
);

/**
 * @swagger
 * /api/orders/{id}/complete:
 *   patch:
 *     tags: [Orders]
 *     summary: Completar un pedido en proceso (Delivery)
 *     description: El pedido pasa a Completed y el delivery vuelve a estar disponible.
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
 *         description: OK
 *       400:
 *         description: El pedido no está InProgress
 *       404:
 *         description: Pedido no encontrado
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Rol no autorizado
 */
// Completar pedido
router.patch(
    "/:id/complete",
    requireRole(ROLES.DELIVERY),
    orderController.completeOrder
);

export default router;
