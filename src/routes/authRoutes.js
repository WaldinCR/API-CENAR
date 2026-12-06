
import express from "express";
import { rateLimit } from "express-rate-limit";

import * as controller from "../controllers/authController.js";

import { single } from "../middleware/uploadMiddleware.js";

import { validateRequest } from "../middleware/validationMiddleware.js";

import {
    loginValidator,
    registerPersonValidator,
    registerCommerceValidator,
    confirmEmailValidator,
    forgotPasswordValidator,
    resetPasswordValidator
} from "../validators/authValidator.js";

const router = express.Router();

function createLimiter(limit) {
    return rateLimit({
        windowMs: 15 * 60 * 1000,
        limit,
        standardHeaders: true,
        legacyHeaders: false,

        handler: (req, res) => {
            return res.status(429).json({
                message: "Demasiadas solicitudes. Intente nuevamente mas tarde."
            });
        }
    });
}

const loginLimiter = createLimiter(10);
const registrationLimiter = createLimiter(10);
const recoveryLimiter = createLimiter(5);
const confirmationLimiter = createLimiter(20);

/**
 * @swagger
 * tags:
 *   - name: Auth
 *     description: Autenticación y gestión de cuentas
 */

// Iniciar sesión
router.post(
    "/login",
    loginLimiter,
    loginValidator,
    validateRequest,
    controller.login
);
/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Iniciar sesión
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userNameOrEmail, password]
 *             properties:
 *               userNameOrEmail:
 *                 type: string
 *                 example: admin
 *               password:
 *                 type: string
 *                 example: P@ssw0rd!
 *     responses:
 *       200:
 *         description: Inicio de sesión exitoso
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: Credenciales incorrectas
 *       429:
 *         description: Demasiadas solicitudes
 */

// Registrar cliente
router.post(
    "/register-client",
    registrationLimiter,
    single("photo"),
    registerPersonValidator,
    validateRequest,
    controller.registerClient
);
/**
 * @swagger
 * /api/auth/register-client:
 *   post:
 *     tags: [Auth]
 *     summary: Registrar cliente
 *     responses:
 *       201:
 *         description: Cliente registrado
 *       400:
 *         description: Datos inválidos
 */

// Registrar delivery
router.post(
    "/register-delivery",
    registrationLimiter,
    single("photo"),
    registerPersonValidator,
    validateRequest,
    controller.registerDelivery
);
/**
 * @swagger
 * /api/auth/register-delivery:
 *   post:
 *     tags: [Auth]
 *     summary: Registrar repartidor
 *     responses:
 *       201:
 *         description: Repartidor registrado
 *       400:
 *         description: Datos inválidos
 */

// Registrar comercio
router.post(
    "/register-commerce",
    registrationLimiter,
    single("logo"),
    registerCommerceValidator,
    validateRequest,
    controller.registerCommerce
);
/**
 * @swagger
 * /api/auth/register-commerce:
 *   post:
 *     tags: [Auth]
 *     summary: Registrar comercio
 *     responses:
 *       201:
 *         description: Comercio registrado
 *       400:
 *         description: Datos inválidos
 */
// Consultar tipos de comercio
router.get(
    "/commerce-types",
    controller.getCommerceTypes
);
/**
 * @swagger
 * /api/auth/confirm-email:
 *   post:
 *     tags: [Auth]
 *     summary: Confirmar correo electrónico
 *     responses:
 *       200:
 *         description: Correo confirmado
 *       400:
 *         description: Token inválido o expirado
 */
// Confirmar correo
router.post(
    "/confirm-email",
    confirmationLimiter,
    confirmEmailValidator,
    validateRequest,
    controller.confirmEmail
);
/**
 * @swagger
 * /api/auth/forgot-password:
 *   post:
 *     tags: [Auth]
 *     summary: Solicitar recuperación de contraseña
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userNameOrEmail]
 *             properties:
 *               userNameOrEmail:
 *                 type: string
 *                 example: usuario@correo.com
 *     responses:
 *       200:
 *         description: Solicitud procesada
 */
// Recuperar contraseña
router.post(
    "/forgot-password",
    recoveryLimiter,
    forgotPasswordValidator,
    validateRequest,
    controller.forgotPassword
);
/**
 * @swagger
 * /api/auth/reset-password:
 *   post:
 *     tags: [Auth]
 *     summary: Restablecer contraseña
 *     responses:
 *       200:
 *         description: Contraseña actualizada
 *       400:
 *         description: Token inválido o expirado
 */
// Restablecer contraseña
router.post(
    "/reset-password",
    recoveryLimiter,
    resetPasswordValidator,
    validateRequest,
    controller.resetPassword
);
/**
 * @swagger
 * /api/auth/resend-activation:
 *   post:
 *     tags: [Auth]
 *     summary: Reenviar activación de cuenta
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userNameOrEmail]
 *             properties:
 *               userNameOrEmail:
 *                 type: string
 *                 example: usuario@correo.com
 *     responses:
 *       200:
 *         description: Solicitud procesada
 */
// Reenviar activación
router.post(
    "/resend-activation",
    recoveryLimiter,
    forgotPasswordValidator,
    validateRequest,
    controller.resendActivation
);

export default router;
