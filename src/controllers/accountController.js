const accountService = require(
    '../services/accountService'
);

function handleError(error, res, next) {
    if (
        [400, 401, 403, 404, 409, 415, 422]
            .includes(error.status)
    ) {
        return res.status(error.status).json({
            message: error.message
        });
    }

    return next(error);
}

async function getAccount(req, res, next) {
    try {
        const { id, role } = req.user;

        const account = await accountService.getAccount(
            id,
            role
        );

        res.set('Cache-Control', 'no-store');

        return res.status(200).json(account);

    } catch (error) {
        return handleError(
            error,
            res,
            next
        );
    }
}

async function updateAccount(req, res, next) {
    try {
        const { id, role } = req.user;

        const account = await accountService.updateAccount(
            id,
            role,
            req.body || {},
            req.file
        );

        res.set('Cache-Control', 'no-store');

        return res.status(200).json({
            message: 'Perfil actualizado correctamente.',
            user: account
        });

    } catch (error) {
        return handleError(
            error,
            res,
            next
        );
    }
}

module.exports = {
    getAccount,
    updateAccount
};