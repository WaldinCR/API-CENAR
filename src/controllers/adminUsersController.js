const adminUsersService = require(
    '../services/adminUsersService'
);

function handleError(error, res, next) {
    if (
        [400, 401, 403, 404, 409, 422]
            .includes(error.status)
    ) {
        return res.status(error.status).json({
            message: error.message
        });
    }

    return next(error);
}

async function listClients(req, res, next) {
    try {
        const result = await adminUsersService.listClients(
            req.query
        );

        return res.status(200).json(result);

    } catch (error) {
        return handleError(error, res, next);
    }
}

async function listDeliveries(req, res, next) {
    try {
        const result = await adminUsersService.listDeliveries(
            req.query
        );

        return res.status(200).json(result);

    } catch (error) {
        return handleError(error, res, next);
    }
}

async function listCommerces(req, res, next) {
    try {
        const result = await adminUsersService.listCommerces(
            req.query
        );

        return res.status(200).json(result);

    } catch (error) {
        return handleError(error, res, next);
    }
}

async function listAdmins(req, res, next) {
    try {
        const result = await adminUsersService.listAdmins(
            req.query
        );

        return res.status(200).json(result);

    } catch (error) {
        return handleError(error, res, next);
    }
}

async function createAdmin(req, res, next) {
    try {
        const admin = await adminUsersService.createAdmin(
            req.body
        );

        return res.status(201).json({
            message: 'Administrador creado correctamente.',
            user: admin
        });

    } catch (error) {
        return handleError(error, res, next);
    }
}

async function updateAdmin(req, res, next) {
    try {
        const admin = await adminUsersService.updateAdmin(
            req.params.id,
            req.user.id,
            req.body
        );

        return res.status(200).json({
            message: 'Administrador actualizado correctamente.',
            user: admin
        });

    } catch (error) {
        return handleError(error, res, next);
    }
}

async function updateUserStatus(req, res, next) {
    try {
        const user = await adminUsersService.updateUserStatus(
            req.params.id,
            req.user.id,
            req.body.isActive
        );

        return res.status(200).json({
            message: user.isActive
                ? 'Usuario activado correctamente.'
                : 'Usuario inactivado correctamente.',
            user
        });

    } catch (error) {
        return handleError(error, res, next);
    }
}

module.exports = {
    listClients,
    listDeliveries,
    listCommerces,
    listAdmins,
    createAdmin,
    updateAdmin,
    updateUserStatus
};