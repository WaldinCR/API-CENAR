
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

// Crear pedido
router.post(
    "/",
    requireRole(ROLES.CLIENT),
    createOrderValidator,
    validateMiddleware,
    orderController.create
);

// Listar pedidos del cliente
router.get(
    "/my-orders",
    requireRole(ROLES.CLIENT),
    orderController.getMyOrders
);

// Obtener detalle de un pedido del cliente
router.get(
    "/my-orders/:id",
    requireRole(ROLES.CLIENT),
    orderController.getMyOrderById
);

// ==========================================
// COMMERCE
// ==========================================

// Listar pedidos del comercio
router.get(
    "/commerce",
    requireRole(ROLES.COMMERCE),
    orderController.getCommerceOrders
);

// Obtener detalle de un pedido del comercio
router.get(
    "/commerce/:id",
    requireRole(ROLES.COMMERCE),
    orderController.getCommerceOrderById
);

// Asignar delivery automáticamente
router.patch(
    "/:id/assign-delivery",
    requireRole(ROLES.COMMERCE),
    orderController.assignDelivery
);

// ==========================================
// DELIVERY
// ==========================================

// Listar pedidos asignados al delivery
router.get(
    "/delivery",
    requireRole(ROLES.DELIVERY),
    orderController.getDeliveryOrders
);

// Obtener detalle de un pedido asignado
router.get(
    "/delivery/:id",
    requireRole(ROLES.DELIVERY),
    orderController.getDeliveryOrderById
);

// Completar pedido
router.patch(
    "/:id/complete",
    requireRole(ROLES.DELIVERY),
    orderController.completeOrder
);

export default router;
