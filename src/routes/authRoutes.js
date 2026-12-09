
import express from "express";
import { rateLimit, ipKeyGenerator } from "express-rate-limit";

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

function createLimiter(limit, options = {}) {
    return rateLimit({
        windowMs: 15 * 60 * 1000,
        limit,
        standardHeaders: true,
        legacyHeaders: false,
        ...options,

        handler: (req, res) => {
            return res.status(429).json({
                message: "Demasiadas solicitudes. Intente nuevamente mas tarde."
            });
        }
    });
}

// Solo cuentan los intentos fallidos, por IP y cuenta; así varios usuarios de la misma red no se bloquean entre sí
const loginLimiter = createLimiter(10, {
    skipSuccessfulRequests: true,
    keyGenerator: req => {
        const account = typeof req.body?.userNameOrEmail === "string"
            ? req.body.userNameOrEmail.trim().toLowerCase()
            : "";

        return `${ipKeyGenerator(req.ip)}|${account}`;
    }
});
const loginIpLimiter = createLimiter(100, { skipSuccessfulRequests: true });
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
    loginIpLimiter,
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
 *         description: Credenciales incorrectas o cuenta inactiva
 *       429:
 *         description: Demasiadas solicitudes
 */

// Registrar cliente
router.post(
    "/register-client",
    registrationLimiter,
    single("profileImage"),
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
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [firstName, lastName, userName, email, password, confirmPassword, phone, profileImage]
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               userName:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               confirmPassword:
 *                 type: string
 *               phone:
 *                 type: string
 *               profileImage:
 *                 type: string
 *                 format: binary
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
    single("profileImage"),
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
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [firstName, lastName, userName, email, password, confirmPassword, phone, profileImage]
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               userName:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               confirmPassword:
 *                 type: string
 *               phone:
 *                 type: string
 *               profileImage:
 *                 type: string
 *                 format: binary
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
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [userName, email, password, confirmPassword, name, phone, openingTime, closingTime, commerceTypeId, logo]
 *             properties:
 *               userName:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               confirmPassword:
 *                 type: string
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               phone:
 *                 type: string
 *               openingTime:
 *                 type: string
 *               closingTime:
 *                 type: string
 *               commerceTypeId:
 *                 type: string
 *               logo:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Comercio registrado
 *       400:
 *         description: Datos inválidos
 */
/**
 * @swagger
 * /api/auth/commerce-types:
 *   get:
 *     summary: Listar tipos de comercio para el registro de comercios
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Lista de tipos de comercio (id, nombre e icono)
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
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token]
 *             properties:
 *               token:
 *                 type: string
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
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token, password, confirmPassword]
 *             properties:
 *               token:
 *                 type: string
 *               password:
 *                 type: string
 *               confirmPassword:
 *                 type: string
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
