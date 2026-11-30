const {
    validationResult
} = require('express-validator');

function validateRequest(req, res, next) {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            message: 'Los datos proporcionados no son validos.',

            errors: errors.array({
                onlyFirstError: true
            }).map(error => ({
                field: error.path,
                message: error.msg
            }))
        });
    }

    return next();
}

module.exports = {
    validateRequest
};