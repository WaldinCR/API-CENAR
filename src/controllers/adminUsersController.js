
import * as adminUsersService from "../services/adminUsersService.js";

function handleError(error, res, next) {
    if ([400, 401, 403, 404, 409, 422].includes(error.status)) {
        return res.status(error.status).json({
            message: error.message
        });
    }

    return next(error);
}

async function listClients(req, res, next) {
    try {
        const clients = await adminUsersService.listClients(req.query);
        return res.status(200).json(clients);
    } catch (error) {
        return handleError(error, res, next);
    }
}

async function listDeliveries(req, res, next) {
    try {
        const deliveries = await adminUsersService.listDeliveries(req.query);
        return res.status(200).json(deliveries);
    } catch (error) {
        return handleError(error, res, next);
    }
}

async function listCommerces(req, res, next) {
    try {
        const commerces = await adminUsersService.listCommerces(req.query);
        return res.status(200).json(commerces);
    } catch (error) {
        return handleError(error, res, next);
    }
}

async function listAdmins(req, res, next) {
    try {
        const admins = await adminUsersService.listAdmins(req.query);
        return res.status(200).json(admins);
    } catch (error) {
        return handleError(error, res, next);
    }
}

async function createAdmin(req, res, next) {
    try {
        const admin = await adminUsersService.createAdmin(req.body);
        return res.status(201).json(admin);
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

        return res.status(200).json(admin);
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

        const message = req.body.isActive
            ? "Usuario activado correctamente"
            : "Usuario desactivado correctamente";

        return res.status(200).json({
            message,
            user
        });
    } catch (error) {
        return handleError(error, res, next);
    }
}

export {
    listClients,
    listDeliveries,
    listCommerces,
    listAdmins,
    createAdmin,
    updateAdmin,
    updateUserStatus
};
