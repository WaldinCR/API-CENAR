const {
    body,
    param,
    query
} = require('express-validator');

function allowedBodyFields(fields) {
    return body().custom((value, { req }) => {
        const data = req.body;

        if (
            !data ||
            typeof data !== 'object' ||
            Array.isArray(data)
        ) {
            throw new Error(
                'El cuerpo de la solicitud no es valido.'
            );
        }

        const invalidFields = Object.keys(data)
            .filter(field => !fields.includes(field));

        if (invalidFields.length) {
            throw new Error(
                'La solicitud contiene campos no permitidos.'
            );
        }

        return true;
    });
}

function optionalField(field, optional) {
    const validator = body(field);

    return optional
        ? validator.optional()
        : validator;
}

function adminFields(optional = false) {
    return [
        optionalField('firstName', optional)
            .isString()
            .bail()
            .trim()
            .isLength({ min: 1, max: 80 })
            .withMessage('Ingrese un nombre valido.'),

        optionalField('lastName', optional)
            .isString()
            .bail()
            .trim()
            .isLength({ min: 1, max: 80 })
            .withMessage('Ingrese un apellido valido.'),

        optionalField('userName', optional)
            .isString()
            .bail()
            .trim()
            .matches(/^[a-zA-Z0-9._-]{3,50}$/)
            .withMessage('Ingrese un nombre de usuario valido.'),

        optionalField('email', optional)
            .isString()
            .bail()
            .trim()
            .isEmail()
            .withMessage('Ingrese un correo valido.')
            .bail()
            .isLength({ max: 254 })
            .withMessage('El correo es demasiado largo.'),

        optionalField('phone', optional)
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

        body('nationalId')
            .optional()
            .isString()
            .bail()
            .trim()
            .matches(/^(\d{11}|\d{3}-\d{7}-\d)$/)
            .withMessage('Ingrese una cedula con formato valido.')
    ];
}

function passwordFields(optional = false) {
    return [
        optionalField('password', optional)
            .isString()
            .withMessage('La contrasena es requerida.')
            .bail()
            .isLength({ min: 8, max: 72 })
            .withMessage('La contrasena debe tener entre 8 y 72 caracteres.')
            .bail()
            .custom(value => {
                if (
                    Buffer.byteLength(value, 'utf8') > 72
                ) {
                    throw new Error(
                        'La contrasena no puede superar 72 bytes.'
                    );
                }

                return true;
            }),

        optionalField('confirmPassword', optional)
            .isString()
            .withMessage('Debe confirmar la contrasena.')
            .bail()
            .notEmpty()
            .withMessage('Debe confirmar la contrasena.'),

        body().custom((value, { req }) => {
            const {
                password,
                confirmPassword
            } = req.body || {};

            if (
                optional &&
                password === undefined &&
                confirmPassword === undefined
            ) {
                return true;
            }

            if (
                typeof password !== 'string' ||
                typeof confirmPassword !== 'string' ||
                password !== confirmPassword
            ) {
                throw new Error(
                    'Las contrasenas no coinciden.'
                );
            }

            return true;
        })
    ];
}

const adminBodyFields = [
    'firstName',
    'lastName',
    'userName',
    'email',
    'phone',
    'nationalId',
    'password',
    'confirmPassword'
];

const idValidator = param('id')
    .isMongoId()
    .withMessage('Identificador de usuario no valido.');

const createAdminValidator = [
    allowedBodyFields(adminBodyFields),
    ...adminFields(),
    ...passwordFields()
];

const updateAdminValidator = [
    idValidator,

    allowedBodyFields(adminBodyFields),

    body().custom((value, { req }) => {
        if (!Object.keys(req.body || {}).length) {
            throw new Error(
                'Debe proporcionar datos para actualizar.'
            );
        }

        return true;
    }),

    ...adminFields(true),
    ...passwordFields(true)
];

const updateStatusValidator = [
    idValidator,

    allowedBodyFields([
        'isActive'
    ]),

    body('isActive')
        .custom(value => {
            if (typeof value !== 'boolean') {
                throw new Error(
                    'El estado debe ser true o false.'
                );
            }

            return true;
        })
];

const listUsersValidator = [
    query('page')
        .optional()
        .isString()
        .bail()
        .isInt({ min: 1, max: 1000000 })
        .withMessage('Numero de pagina no valido.'),

    query('pageSize')
        .optional()
        .isString()
        .bail()
        .isInt({ min: 1, max: 100 })
        .withMessage('Tamano de pagina no valido.'),

    query('search')
        .optional()
        .isString()
        .bail()
        .trim()
        .isLength({ max: 100 })
        .withMessage('Busqueda no valida.'),

    query('isActive')
        .optional()
        .isString()
        .bail()
        .isIn(['true', 'false'])
        .withMessage('Estado no valido.'),

    query('isAvailable')
        .optional()
        .isString()
        .bail()
        .isIn(['true', 'false'])
        .withMessage('Disponibilidad no valida.'),

    query('isDefault')
        .optional()
        .isString()
        .bail()
        .isIn(['true', 'false'])
        .withMessage('Filtro no valido.'),

    query('commerceTypeId')
        .optional()
        .isString()
        .bail()
        .isMongoId()
        .withMessage('Tipo de comercio no valido.'),

    query('sortBy')
        .optional()
        .isString()
        .bail()
        .isLength({ min: 1, max: 30 })
        .withMessage('Campo de ordenamiento no valido.'),

    query('sortDirection')
        .optional()
        .isString()
        .bail()
        .isIn(['asc', 'desc'])
        .withMessage('Direccion de ordenamiento no valida.')
];

module.exports = {
    createAdminValidator,
    updateAdminValidator,
    updateStatusValidator,
    listUsersValidator
};