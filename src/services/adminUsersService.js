const mongoose = require('mongoose');

const {
    User,
    Commerce,
    Order,
    ROLES,
    ORDER_STATUS
} = require('../models');

const {
    validatePassword,
    hashPassword
} = require('./passwordService');

function createError(message, status) {
    const error = new Error(message);

    error.status = status;

    return error;
}

function escapeRegex(value) {
    return value.replace(
        /[.*+?^${}()|[\]\\]/g,
        '\\$&'
    );
}

function parseBoolean(value) {
    if (value === 'true' || value === true) {
        return true;
    }

    if (value === 'false' || value === false) {
        return false;
    }

    throw createError(
        'El filtro debe ser true o false.',
        400
    );
}

function getListOptions(role, query) {
    const page = Number(query.page ?? 1);
    const pageSize = Number(query.pageSize ?? 10);

    if (
        !Number.isSafeInteger(page) ||
        page < 1 ||
        page > 1000000 ||
        !Number.isSafeInteger(pageSize) ||
        pageSize < 1 ||
        pageSize > 100
    ) {
        throw createError(
            'Parametros de paginacion no validos.',
            400
        );
    }

    const allowedSortFields = [
        'userName',
        'email',
        'phone',
        'isActive',
        'createdAt',
        'updatedAt'
    ];

    if (role === ROLES.COMMERCE) {
        allowedSortFields.push(
            'name',
            'openingTime',
            'closingTime'
        );
    } else {
        allowedSortFields.push(
            'firstName',
            'lastName'
        );
    }

    if (role === ROLES.DELIVERY) {
        allowedSortFields.push('isAvailable');
    }

    if (role === ROLES.ADMIN) {
        allowedSortFields.push('isDefault');
    }

    const sortBy = query.sortBy ||
        (role === ROLES.COMMERCE
            ? 'name'
            : 'firstName');

    const sortDirection =
        query.sortDirection || 'asc';

    if (!allowedSortFields.includes(sortBy)) {
        throw createError(
            'Campo de ordenamiento no permitido.',
            400
        );
    }

    if (!['asc', 'desc'].includes(sortDirection)) {
        throw createError(
            'Direccion de ordenamiento no valida.',
            400
        );
    }

    return {
        page,
        pageSize,
        sortBy,
        sortDirection,
        skip: (page - 1) * pageSize
    };
}

async function listUsers(role, query = {}) {
    const options = getListOptions(
        role,
        query
    );

    const filters = {
        role
    };

    if (query.isActive !== undefined) {
        filters.isActive = parseBoolean(
            query.isActive
        );
    }

    if (query.isAvailable !== undefined) {
        if (role !== ROLES.DELIVERY) {
            throw createError(
                'Filtro de disponibilidad no permitido.',
                400
            );
        }

        filters.isAvailable = parseBoolean(
            query.isAvailable
        );
    }

    if (query.isDefault !== undefined) {
        if (role !== ROLES.ADMIN) {
            throw createError(
                'Filtro de administrador predeterminado no permitido.',
                400
            );
        }

        filters.isDefault = parseBoolean(
            query.isDefault
        );
    }

    const pipeline = [
        {
            $match: filters
        },
        {
            $project: {
                firstName: 1,
                lastName: 1,
                userName: 1,
                email: 1,
                phone: 1,
                nationalId: 1,
                profileImage: 1,
                role: 1,
                isActive: 1,
                isDefault: 1,
                isAvailable: 1,
                createdAt: 1,
                updatedAt: 1
            }
        }
    ];

    if (role === ROLES.COMMERCE) {
        pipeline.push(
            {
                $lookup: {
                    from: Commerce.collection.name,
                    localField: '_id',
                    foreignField: 'user',
                    as: 'commerce'
                }
            },
            {
                $unwind: {
                    path: '$commerce',
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $addFields: {
                    commerceId: '$commerce._id',
                    name: '$commerce.name',
                    logo: '$commerce.logo',
                    openingTime: '$commerce.openingTime',
                    closingTime: '$commerce.closingTime',
                    commerceType: '$commerce.commerceType'
                }
            },
            {
                $unset: 'commerce'
            }
        );

        if (query.commerceTypeId !== undefined) {
            if (!mongoose.isObjectIdOrHexString(
                query.commerceTypeId
            )) {
                throw createError(
                    'Tipo de comercio no valido.',
                    400
                );
            }

            pipeline.push({
                $match: {
                    commerceType: new mongoose.Types.ObjectId(
                        query.commerceTypeId
                    )
                }
            });
        }

    } else if (query.commerceTypeId !== undefined) {
        throw createError(
            'Filtro de tipo de comercio no permitido.',
            400
        );
    }

    if (query.search !== undefined) {
        if (
            typeof query.search !== 'string' ||
            query.search.length > 100
        ) {
            throw createError(
                'Busqueda no valida.',
                400
            );
        }

        const search = query.search.trim();

        if (search) {
            const regex = new RegExp(
                escapeRegex(search),
                'i'
            );

            const searchFields = [
                'firstName',
                'lastName',
                'userName',
                'email',
                'phone'
            ];

            if (role === ROLES.COMMERCE) {
                searchFields.push('name');
            }

            if (role === ROLES.ADMIN) {
                searchFields.push('nationalId');
            }

            pipeline.push({
                $match: {
                    $or: searchFields.map(field => ({
                        [field]: regex
                    }))
                }
            });
        }
    }

    const direction =
        options.sortDirection === 'asc' ? 1 : -1;

    const itemPipeline = [
        {
            $sort: {
                [options.sortBy]: direction,
                _id: 1
            }
        },
        {
            $skip: options.skip
        },
        {
            $limit: options.pageSize
        }
    ];

    if (role !== ROLES.ADMIN) {
        let orderField;
        let localField = '$_id';

        if (role === ROLES.CLIENT) {
            orderField = '$client';
        }

        if (role === ROLES.DELIVERY) {
            orderField = '$delivery';
        }

        if (role === ROLES.COMMERCE) {
            orderField = '$commerce';
            localField = '$commerceId';
        }

        const conditions = [
            {
                $ne: [
                    { $ifNull: ['$$referenceId', null] },
                    null
                ]
            },
            {
                $eq: [orderField, '$$referenceId']
            }
        ];

        if (role === ROLES.DELIVERY) {
            conditions.push({
                $eq: [
                    '$status',
                    ORDER_STATUS.COMPLETED
                ]
            });
        }

        itemPipeline.push(
            {
                $lookup: {
                    from: Order.collection.name,
                    let: {
                        referenceId: localField
                    },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: conditions
                                }
                            }
                        },
                        {
                            $count: 'total'
                        }
                    ],
                    as: 'orderStats'
                }
            },
            {
                $addFields: {
                    ordersCount: {
                        $ifNull: [
                            {
                                $arrayElemAt: [
                                    '$orderStats.total',
                                    0
                                ]
                            },
                            0
                        ]
                    }
                }
            },
            {
                $unset: 'orderStats'
            }
        );
    }

    itemPipeline.push(
        {
            $addFields: {
                id: {
                    $toString: '$_id'
                }
            }
        },
        {
            $unset: '_id'
        }
    );

    pipeline.push({
        $facet: {
            items: itemPipeline,
            metadata: [
                {
                    $count: 'total'
                }
            ]
        }
    });

    const [result] = await User.aggregate(
        pipeline
    ).collation({
        locale: 'en',
        strength: 2
    });

    const total =
        result?.metadata?.[0]?.total || 0;

    return {
        items: result?.items || [],
        pagination: {
            page: options.page,
            pageSize: options.pageSize,
            total,
            totalPages: Math.ceil(
                total / options.pageSize
            )
        }
    };
}

function listClients(query) {
    return listUsers(
        ROLES.CLIENT,
        query
    );
}

function listDeliveries(query) {
    return listUsers(
        ROLES.DELIVERY,
        query
    );
}

function listCommerces(query) {
    return listUsers(
        ROLES.COMMERCE,
        query
    );
}

function listAdmins(query) {
    return listUsers(
        ROLES.ADMIN,
        query
    );
}

async function validateUniqueUser(
    email,
    userName,
    excludedId
) {
    const exclusion = excludedId
        ? {
            _id: {
                $ne: excludedId
            }
        }
        : {};

    if (email !== undefined) {
        const existingEmail = await User.exists({
            ...exclusion,
            email: email.trim().toLowerCase()
        });

        if (existingEmail) {
            throw createError(
                'El correo ya esta registrado.',
                409
            );
        }
    }

    if (userName !== undefined) {
        const existingUserName = await User.exists({
            ...exclusion,
            userName: userName.trim()
        }).collation({
            locale: 'en',
            strength: 2
        });

        if (existingUserName) {
            throw createError(
                'El nombre de usuario ya esta registrado.',
                409
            );
        }
    }
}

function handleDatabaseError(error) {
    if (error.code === 11000) {
        throw createError(
            'El correo o nombre de usuario ya existe.',
            409
        );
    }

    if (error.name === 'ValidationError') {
        throw createError(
            'Los datos proporcionados no son validos.',
            422
        );
    }

    throw error;
}

async function createAdmin(data) {
    validatePassword(
        data.password,
        data.confirmPassword
    );

    await validateUniqueUser(
        data.email,
        data.userName
    );

    const password = await hashPassword(
        data.password
    );

    try {
        const admin = await User.create({
            firstName: data.firstName,
            lastName: data.lastName,
            userName: data.userName,
            email: data.email,
            phone: data.phone,
            nationalId: data.nationalId,
            password,
            role: ROLES.ADMIN,
            isActive: true,
            isDefault: false
        });

        return admin.toJSON();

    } catch (error) {
        handleDatabaseError(error);
    }
}

async function findTargetUser(
    userId,
    authenticatedId
) {
    if (!mongoose.isObjectIdOrHexString(userId)) {
        throw createError(
            'Identificador de usuario no valido.',
            400
        );
    }

    if (
        userId.toString().toLowerCase() ===
        authenticatedId.toString().toLowerCase()
    ) {
        throw createError(
            'No puede modificar su propia cuenta.',
            403
        );
    }

    const user = await User.findById(
        userId
    );

    if (!user) {
        throw createError(
            'El usuario no existe.',
            404
        );
    }

    if (user.isDefault) {
        throw createError(
            'El administrador predeterminado no puede ser modificado.',
            403
        );
    }

    return user;
}

async function updateAdmin(
    adminId,
    authenticatedId,
    data
) {
    const admin = await findTargetUser(
        adminId,
        authenticatedId
    );

    if (admin.role !== ROLES.ADMIN) {
        throw createError(
            'El usuario no es un administrador.',
            404
        );
    }

    await validateUniqueUser(
        data.email,
        data.userName,
        admin._id
    );

    const allowedFields = [
        'firstName',
        'lastName',
        'userName',
        'email',
        'phone',
        'nationalId'
    ];

    const updates = {};

    for (const field of allowedFields) {
        if (data[field] !== undefined) {
            updates[field] = data[field];
        }
    }

    if (updates.email !== undefined) {
        updates.email = updates.email
            .trim()
            .toLowerCase();
    }

    if (
        data.password !== undefined ||
        data.confirmPassword !== undefined
    ) {
        validatePassword(
            data.password,
            data.confirmPassword
        );

        updates.password = await hashPassword(
            data.password
        );
    }

    if (!Object.keys(updates).length) {
        throw createError(
            'No se proporcionaron datos para actualizar.',
            400
        );
    }

    const operation = {
        $set: updates
    };

    if (
        updates.password !== undefined ||
        (
            updates.email !== undefined &&
            updates.email !== admin.email
        )
    ) {
        operation.$unset = {
            resetPasswordTokenHash: 1,
            resetPasswordTokenExpiresAt: 1
        };
    }

    try {
        const updatedAdmin = await User.findOneAndUpdate(
            {
                _id: admin._id,
                role: ROLES.ADMIN,
                isDefault: false,
                updatedAt: admin.updatedAt
            },
            operation,
            {
                returnDocument: 'after',
                runValidators: true
            }
        );

        if (!updatedAdmin) {
            throw createError(
                'El administrador ha cambiado. Intente nuevamente.',
                409
            );
        }

        return updatedAdmin.toJSON();

    } catch (error) {
        handleDatabaseError(error);
    }
}

async function updateUserStatus(
    userId,
    authenticatedId,
    isActive
) {
    if (typeof isActive !== 'boolean') {
        throw createError(
            'El estado debe ser true o false.',
            400
        );
    }

    const user = await findTargetUser(
        userId,
        authenticatedId
    );

    if (
        isActive &&
        user.role === ROLES.COMMERCE
    ) {
        const commerce = await Commerce.exists({
            user: user._id
        });

        if (!commerce) {
            throw createError(
                'El perfil del comercio no existe.',
                409
            );
        }
    }

    const updatedUser = await User.findOneAndUpdate(
        {
            _id: user._id,
            isDefault: false,
            updatedAt: user.updatedAt
        },
        {
            $set: {
                isActive
            },
            $unset: {
                activationTokenHash: 1,
                activationTokenExpiresAt: 1,
                resetPasswordTokenHash: 1,
                resetPasswordTokenExpiresAt: 1
            }
        },
        {
            returnDocument: 'after',
            runValidators: true
        }
    );

    if (!updatedUser) {
        throw createError(
            'El usuario ha cambiado. Intente nuevamente.',
            409
        );
    }

    return updatedUser.toJSON();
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