
import { Router } from "express";

import * as controller from "../controllers/adminDashboardController.js";

import {
    authenticate,
    requireRole
} from "../middleware/authMiddleware.js";

import { ROLES } from "../models/constants.model.js";

const router = Router();

/**
 * @swagger
 * tags:
 *   - name: Admin Dashboard
 *     description: Panel de administración y métricas
 */

/**
 * @swagger
 * /api/admin/dashboard:
 *   get:
 *     tags: [Admin Dashboard]
 *     summary: Obtener métricas del panel administrativo
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Métricas del sistema obtenidas correctamente
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Se requiere rol de administrador
 */
router.get(
    "/",
    authenticate,
    requireRole(ROLES.ADMIN),
    controller.getDashboard
);

export default router;
