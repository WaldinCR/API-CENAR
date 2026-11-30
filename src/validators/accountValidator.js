const { body } = require('express-validator');

const {
    ROLES,
    TIME_PATTERN
} = require('../models/constants');

const allowedFields = {
    [ROLES.CLIENT]: [
        'firstName',
        'lastName',
        'phone'
    ],

    [ROLES.DELIVERY]: [
        'firstName',
        'lastName',
        'phone'
    ],

    [ROLES.COMMERCE]: [
        'phone',
        'email',
        'openingTime',
        'closingTime'
    ]
};

const updateAccountValidator = [
    body().custom((value, { req }) => {
        const fields = allowedFields[req.user.role] || [];

        const data = req.body || {};

        const invalidFields = Object.keys(data)
            .filter(field => !fields.includes(field));

        if (invalidFields.length) {
            throw new Error(
                'El formulario contiene campos no permitidos para este rol.'
            );
        }

        if (!Object.keys(data).length && !req.file) {
            throw new Error(
                'Debe proporcionar al menos un campo para actualizar.'
            );
        }

        return true;
    }),

    body('firstName')
        .optional()
        .isString()
        .bail()
        .trim()
        .isLength({ min: 1, max: 80 })
        .withMessage('Ingrese un nombre valido.'),

    body('lastName')
        .optional()
        .isString()
        .bail()
        .trim()
        .isLength({ min: 1, max: 80 })
        .withMessage('Ingrese un apellido valido.'),

    body('phone')
        .optional()
        .isString()
        .bail()
        .trim()
        .matches(/^\+?[\d\s()-]{7,20}$/)
        .withMessage('Ingrese un telefono valido.')
        .bail()
        .custom(value => {
            if (value.replace(/\D/g, '').length < 7) {
                throw new Error(
                    'Ingrese un telefono valido.'
                );
            }

            return true;
        }),

    body('email')
        .optional()
        .isString()
        .bail()
        .trim()
        .isEmail()
        .withMessage('Ingrese un correo valido.')
        .bail()
        .isLength({ max: 254 })
        .withMessage('El correo es demasiado largo.'),

    body('openingTime')
        .optional()
        .isString()
        .bail()
        .matches(TIME_PATTERN)
        .withMessage('Ingrese una hora de apertura valida.'),

    body('closingTime')
        .optional()
        .isString()
        .bail()
        .matches(TIME_PATTERN)
        .withMessage('Ingrese una hora de cierre valida.')
];

module.exports = {
    updateAccountValidator
};