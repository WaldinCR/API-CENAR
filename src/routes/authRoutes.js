const express = require('express');
const rateLimit = require('express-rate-limit');

const controller = require('../controllers/authController');

const upload = require('../middleware/uploadMiddleware');

const {
    validateRequest
} = require('../middleware/validationMiddleware');

const {
    loginValidator,
    registerPersonValidator,
    registerCommerceValidator,
    confirmEmailValidator,
    forgotPasswordValidator,
    resetPasswordValidator
} = require('../validators/authValidator');

const router = express.Router();

function createLimiter(limit) {
    return rateLimit({
        windowMs: 15 * 60 * 1000,
        limit,
        standardHeaders: true,
        legacyHeaders: false,

        handler: (req, res) => {
            return res.status(429).json({
                message: 'Demasiadas solicitudes. Intente nuevamente mas tarde.'
            });
        }
    });
}

const loginLimiter = createLimiter(10);
const registrationLimiter = createLimiter(10);
const recoveryLimiter = createLimiter(5);
const confirmationLimiter = createLimiter(20);

router.post(
    '/login',
    loginLimiter,
    loginValidator,
    validateRequest,
    controller.login
);

router.post(
    '/register/client',
    registrationLimiter,
    upload.single('photo'),
    registerPersonValidator,
    validateRequest,
    controller.registerClient
);

router.post(
    '/register/delivery',
    registrationLimiter,
    upload.single('photo'),
    registerPersonValidator,
    validateRequest,
    controller.registerDelivery
);

router.post(
    '/register/commerce',
    registrationLimiter,
    upload.single('logo'),
    registerCommerceValidator,
    validateRequest,
    controller.registerCommerce
);

router.get(
    '/commerce-types',
    controller.getCommerceTypes
);

router.post(
    '/confirm-email',
    confirmationLimiter,
    confirmEmailValidator,
    validateRequest,
    controller.confirmEmail
);

router.post(
    '/forgot-password',
    recoveryLimiter,
    forgotPasswordValidator,
    validateRequest,
    controller.forgotPassword
);

router.post(
    '/reset-password',
    recoveryLimiter,
    resetPasswordValidator,
    validateRequest,
    controller.resetPassword
);

router.post(
    '/resend-activation',
    recoveryLimiter,
    forgotPasswordValidator,
    validateRequest,
    controller.resendActivation
);

module.exports = router;