const express = require('express');

const controller = require(
    '../controllers/adminUsersController'
);

const {
    authenticate,
    requireRole
} = require('../middleware/authMiddleware');

const {
    validateRequest
} = require('../middleware/validationMiddleware');

const {
    ROLES
} = require('../models/constants');

const {
    createAdminValidator,
    updateAdminValidator,
    updateStatusValidator,
    listUsersValidator
} = require('../validators/adminUsersValidator');

const router = express.Router();

router.use(
    authenticate,
    requireRole(ROLES.ADMIN)
);

router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');

    return next();
});

router.get(
    '/clients',
    listUsersValidator,
    validateRequest,
    controller.listClients
);

router.get(
    '/deliveries',
    listUsersValidator,
    validateRequest,
    controller.listDeliveries
);

router.get(
    '/commerces',
    listUsersValidator,
    validateRequest,
    controller.listCommerces
);

router.get(
    '/admins',
    listUsersValidator,
    validateRequest,
    controller.listAdmins
);

router.post(
    '/admins',
    createAdminValidator,
    validateRequest,
    controller.createAdmin
);

router.patch(
    '/admins/:id',
    updateAdminValidator,
    validateRequest,
    controller.updateAdmin
);

router.patch(
    '/:id/status',
    updateStatusValidator,
    validateRequest,
    controller.updateUserStatus
);

module.exports = router;