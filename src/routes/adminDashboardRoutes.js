const express = require('express');

const controller = require(
    '../controllers/adminDashboardController'
);

const {
    authenticate,
    requireRole
} = require('../middleware/authMiddleware');

const {
    ROLES
} = require('../models/constants');

const router = express.Router();

router.get(
    '/',
    authenticate,
    requireRole(ROLES.ADMIN),
    controller.getDashboard
);

module.exports = router;