
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { body, validationResult } from 'express-validator';
import * as controller from '../controllers/authController.js';

const router = Router();

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false
});

const loginValidator = [
    body('identifier')
        .trim()
        .notEmpty()
        .withMessage('El usuario o correo es requerido'),

    body('password')
        .notEmpty()
        .withMessage('La contrasena es requerida'),

    (req, res, next) => {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).json({
                message: 'Datos de entrada no validos.',
                errors: errors.array()
            });
        }

        next();
    }
];

/**
 * @swagger
 * tags:
 *   name: Authentication
 *   description: Autenticacion de usuarios
 */

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Iniciar sesion
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - identifier
 *               - password
 *             properties:
 *               identifier:
 *                 type: string
 *                 example: usuario@email.com
 *               password:
 *                 type: string
 *                 example: MiPassword123
 *     responses:
 *       200:
 *         description: Autenticacion exitosa
 *       400:
 *         description: Datos incorrectos
 *       401:
 *         description: Credenciales incorrectas
 *       403:
 *         description: Cuenta inactiva
 */
router.post(
    '/login',
    loginLimiter,
    loginValidator,
    controller.login
);

export default router;
