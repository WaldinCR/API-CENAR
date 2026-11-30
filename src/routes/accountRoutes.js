const express = require('express');

const controller = require(
    '../controllers/accountController'
);

const {
    authenticate,
    requireRole
} = require('../middleware/authMiddleware');

const {
    validateRequest
} = require('../middleware/validationMiddleware');

const {
    updateAccountValidator
} = require('../validators/accountValidator');

const {
    ROLES
} = require('../models/constants');

const upload = require(
    '../middleware/uploadMiddleware'
);

const router = express.Router();

function uploadProfileImage(req, res, next) {
    const field = req.user.role === ROLES.COMMERCE
        ? 'logo'
        : 'photo';

    return upload.single(field)(
        req,
        res,
        next
    );
}

router.use(authenticate);

router.get(
    '/me',
    controller.getAccount
);

router.patch(
    '/me',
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

module.exports = router;