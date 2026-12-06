import * as authService from '../services/authService.js';

function handleError(error, res, next) {
    if ([400, 401, 403, 404, 409, 415, 422, 503]
        .includes(error.status)) {

        return res.status(error.status).json({
            message: error.message
        });
    }

    return next(error);
}

async function login(req, res, next) {
    try {
        const { userNameOrEmail, password } = req.body;

        const result = await authService.login(
            userNameOrEmail,
            password
        );

        res.set('Cache-Control', 'no-store');

        return res.status(200).json(result);

    } catch (error) {
        return handleError(error, res, next);
    }
}

function registrationResponse(res, result) {
    return res.status(201).json({
        message: result.activationEmailSent
            ? 'Registro completado. Revise su correo para activar su cuenta.'
            : 'Cuenta creada. Solicite un nuevo enlace de activacion.',
        ...result
    });
}

async function registerClient(req, res, next) {
    try {
        const result = await authService.registerClient(
            req.body,
            req.file
        );

        return registrationResponse(
            res,
            result
        );

    } catch (error) {
        return handleError(error, res, next);
    }
}

async function registerDelivery(req, res, next) {
    try {
        const result = await authService.registerDelivery(
            req.body,
            req.file
        );

        return registrationResponse(
            res,
            result
        );

    } catch (error) {
        return handleError(error, res, next);
    }
}

async function registerCommerce(req, res, next) {
    try {
        const result = await authService.registerCommerce(
            req.body,
            req.file
        );

        return registrationResponse(
            res,
            result
        );

    } catch (error) {
        return handleError(error, res, next);
    }
}

async function getCommerceTypes(req, res, next) {
    try {
        const types = await authService.getCommerceTypes();

        return res.status(200).json(types);

    } catch (error) {
        return handleError(error, res, next);
    }
}

async function confirmEmail(req, res, next) {
    try {
        const user = await authService.confirmEmail(
            req.body.token
        );

        return res.status(200).json({
            message: 'Cuenta activada correctamente.',
            user
        });

    } catch (error) {
        return handleError(error, res, next);
    }
}

async function forgotPassword(req, res, next) {
    try {
        await authService.forgotPassword(
            req.body.userNameOrEmail
        );

        return res.status(200).json({
            message: 'Si existe una cuenta asociada, recibira un correo con las instrucciones.'
        });

    } catch (error) {
        return handleError(error, res, next);
    }
}

async function resetPassword(req, res, next) {
    try {
        const {
            token,
            password,
            confirmPassword
        } = req.body;

        await authService.resetPassword(
            token,
            password,
            confirmPassword
        );

        return res.status(200).json({
            message: 'Contrasena actualizada correctamente.'
        });

    } catch (error) {
        return handleError(error, res, next);
    }
}

async function resendActivation(req, res, next) {
    try {
        await authService.resendActivation(
            req.body.userNameOrEmail
        );

        return res.status(200).json({
            message: 'Si la cuenta esta pendiente de activacion, recibira un nuevo enlace.'
        });

    } catch (error) {
        return handleError(error, res, next);
    }
}

export {
    login,
    registerClient,
    registerDelivery,
    registerCommerce,
    getCommerceTypes,
    confirmEmail,
    forgotPassword,
    resetPassword,
    resendActivation
};