

/**
 * @swagger
 * tags:
 *   - name: Admin Users
 *     description: Administración de usuarios de la plataforma
 */

/**
 * @swagger
 * /api/admin/users/clients:
 *   get:
 *     tags: [Admin Users]
 *     summary: Listar clientes
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de clientes
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Acceso denegado
 *
 * /api/admin/users/deliveries:
 *   get:
 *     tags: [Admin Users]
 *     summary: Listar repartidores
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de repartidores
 *
 * /api/admin/users/commerces:
 *   get:
 *     tags: [Admin Users]
 *     summary: Listar comercios
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de comercios
 *
 * /api/admin/users/admins:
 *   get:
 *     tags: [Admin Users]
 *     summary: Listar administradores
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de administradores
 *
 *   post:
 *     tags: [Admin Users]
 *     summary: Crear administrador
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       201:
 *         description: Administrador creado
 *       400:
 *         description: Datos inválidos
 *       409:
 *         description: Usuario ya registrado
 *
 * /api/admin/users/admins/{id}:
 *   patch:
 *     tags: [Admin Users]
 *     summary: Actualizar administrador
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
 *     responses:
 *       200:
 *         description: Administrador actualizado
 *       400:
 *         description: Datos inválidos
 *       403:
 *         description: Operación no permitida
 *       404:
 *         description: Administrador no encontrado
 *
 * /api/admin/users/{id}/status:
 *   patch:
 *     tags: [Admin Users]
 *     summary: Activar o desactivar usuario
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
 *               - isActive
 *             properties:
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Estado del usuario actualizado
 *       400:
 *         description: Estado inválido
 *       403:
 *         description: Operación no permitida
 *       404:
 *         description: Usuario no encontrado
 */

import { Router } from "express";

import * as controller from "../controllers/adminUsersController.js";

import {
    authenticate,
    requireRole
} from "../middleware/authMiddleware.js";

import {
    validateRequest
} from "../middleware/validationMiddleware.js";

import { ROLES } from "../models/constants.model.js";

import {
    createAdminValidator,
    updateAdminValidator,
    updateStatusValidator,
    listUsersValidator
} from "../validators/adminUsersValidator.js";

const router = Router();

// Authentication and administrator authorization
router.use(
    authenticate,
    requireRole(ROLES.ADMIN)
);

// Prevent caching of administrative information
router.use((req, res, next) => {
    res.set("Cache-Control", "no-store");

    return next();
});

// List clients
router.get(
    "/clients",
    listUsersValidator,
    validateRequest,
    controller.listClients
);

// List delivery users
router.get(
    "/deliveries",
    listUsersValidator,
    validateRequest,
    controller.listDeliveries
);

// List commerces
router.get(
    "/commerces",
    listUsersValidator,
    validateRequest,
    controller.listCommerces
);

// List administrators
router.get(
    "/admins",
    listUsersValidator,
    validateRequest,
    controller.listAdmins
);

// Create administrator
router.post(
    "/admins",
    createAdminValidator,
    validateRequest,
    controller.createAdmin
);

// Update administrator
router.patch(
    "/admins/:id",
    updateAdminValidator,
    validateRequest,
    controller.updateAdmin
);

// Activate or deactivate user
router.patch(
    "/:id/status",
    updateStatusValidator,
    validateRequest,
    controller.updateUserStatus
);

export default router;
