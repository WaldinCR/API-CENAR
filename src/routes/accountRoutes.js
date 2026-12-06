
import { Router } from "express";

import * as controller from "../controllers/accountController.js";

import {
    authenticate,
    requireRole
} from "../middleware/authMiddleware.js";

import { validateRequest } from "../middleware/validationMiddleware.js";

import {
    updateAccountValidator
} from "../validators/accountValidator.js";

import { ROLES } from "../models/constants.model.js";

import { single } from "../middleware/uploadMiddleware.js";

const router = Router();

function uploadProfileImage(req, res, next) {
    const field = req.user.role === ROLES.COMMERCE
        ? "logo"
        : "profileImage";

    return single(field)(req, res, next);
}

router.use(authenticate);

/**
 * @swagger
 * tags:
 *   - name: Account
 *     description: Gestión de la cuenta del usuario autenticado
 */

router.get(
    "/me",
    controller.getAccount
);
/**
 * @swagger
 * /api/account/me:
 *   get:
 *     tags: [Account]
 *     summary: Obtener información de la cuenta autenticada
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Información de la cuenta obtenida
 *       401:
 *         description: No autenticado
 *
 *   patch:
 *     tags: [Account]
 *     summary: Actualizar información de la cuenta
 *     description: Client y Delivery envían firstName, lastName, phone y profileImage (opcional). Commerce envía email, phone, openingTime, closingTime y logo (opcional).
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               phone:
 *                 type: string
 *               email:
 *                 type: string
 *               openingTime:
 *                 type: string
 *               closingTime:
 *                 type: string
 *               profileImage:
 *                 type: string
 *                 format: binary
 *               logo:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Cuenta actualizada
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Rol no autorizado
 */
router.patch(
    "/me",
    requireRole(
        ROLES.CLIENT,
        ROLES.DELIVERY,
        ROLES.COMMERCE
    ),
    uploadProfileImage,
    updateAccountValidator,
    validateRequest,
    controller.updateAccount
);

export default router;
