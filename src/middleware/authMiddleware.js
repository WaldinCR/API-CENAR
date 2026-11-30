const mongoose = require('mongoose');

const {
    User,
    Commerce,
    ROLES
} = require('../models');

const {
    verifyAccessToken,
    getPasswordVersion
} = require('../services/jwtService');

function unauthorized(res, message) {
    res.set('WWW-Authenticate', 'Bearer');

    return res.status(401).json({
        message
    });
}

async function authenticate(req, res, next) {
    const authorization = req.headers.authorization;

    if (typeof authorization !== 'string') {
        return unauthorized(
            res,
            'Token de autenticacion requerido.'
        );
    }

    const match = authorization.match(
        /^Bearer\s+(\S+)$/i
    );

    if (!match) {
        return unauthorized(
            res,
            'Formato de token no valido.'
        );
    }

    let payload;

    try {
        payload = verifyAccessToken(match[1]);

    } catch (error) {
        if (error.status === 500) {
            return next(error);
        }

        return unauthorized(
            res,
            'Token invalido o expirado.'
        );
    }

    try {
        if (
            !payload ||
            typeof payload !== 'object' ||
            !mongoose.isObjectIdOrHexString(payload.sub) ||
            !Object.values(ROLES).includes(payload.role)
        ) {
            return unauthorized(
                res,
                'Token no valido.'
            );
        }

        const user = await User.findById(payload.sub)
            .select(
                'firstName lastName userName email role isActive isDefault +password'
            )
            .lean();

        if (
            !user ||
            !user.isActive ||
            user.role !== payload.role ||
            !user.password
        ) {
            return unauthorized(
                res,
                'El usuario no esta autorizado.'
            );
        }

        const passwordVersion = getPasswordVersion(
            user.password
        );

        if (payload.passwordVersion !== passwordVersion) {
            return unauthorized(
                res,
                'La sesion ha expirado. Inicie sesion nuevamente.'
            );
        }

        req.user = {
            id: user._id.toString(),
            firstName: user.firstName,
            lastName: user.lastName,
            userName: user.userName,
            email: user.email,
            role: user.role,
            isActive: user.isActive,
            isDefault: user.isDefault
        };

        if (user.role === ROLES.COMMERCE) {
            const commerce = await Commerce.findOne({
                user: user._id
            })
                .select('_id')
                .lean();

            if (!commerce) {
                return unauthorized(
                    res,
                    'El comercio no esta disponible.'
                );
            }

            req.user.commerceId = commerce._id.toString();
        }

        return next();

    } catch (error) {
        return next(error);
    }
}

function requireRole(...roles) {
    return (req, res, next) => {
        if (!req.user?.id) {
            return unauthorized(
                res,
                'Autenticacion requerida.'
            );
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                message: 'No tiene permisos para realizar esta accion.'
            });
        }

        return next();
    };
}

module.exports = {
    authenticate,
    requireRole
};