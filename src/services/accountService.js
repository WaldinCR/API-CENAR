const {
    User,
    Commerce,
    ROLES
} = require('../models');

const {
    saveImage,
    deleteImage
} = require('./fileStorageService');

function createError(message, status) {
    const error = new Error(message);

    error.status = status;

    return error;
}

function pickFields(data, fields) {
    return Object.fromEntries(
        fields
            .filter(field => data[field] !== undefined)
            .map(field => [field, data[field]])
    );
}

function handleDatabaseError(error) {
    if (error.code === 11000) {
        throw createError(
            'El correo ya esta registrado.',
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

function isKnownFailure(error) {
    return [400, 403, 404, 409, 422].includes(error.status) ||
        error.code === 11000 ||
        error.name === 'ValidationError';
}

async function findUser(userId, role) {
    const user = await User.findOne({
        _id: userId,
        role,
        isActive: true
    });

    if (!user) {
        throw createError(
            'El usuario no esta disponible.',
            401
        );
    }

    return user;
}

async function findCommerce(userId) {
    const commerce = await Commerce.findOne({
        user: userId
    });

    if (!commerce) {
        throw createError(
            'El comercio no existe.',
            404
        );
    }

    return commerce;
}

async function getAccount(userId, role) {
    const user = await findUser(
        userId,
        role
    );

    const account = user.toJSON();

    if (role === ROLES.COMMERCE) {
        const commerce = await Commerce.findOne({
            user: user._id
        }).populate(
            'commerceType',
            'name description icon'
        );

        if (!commerce) {
            throw createError(
                'El comercio no existe.',
                404
            );
        }

        account.commerce = commerce.toJSON();
    }

    if (role === ROLES.DELIVERY) {
        account.isAvailable = user.isAvailable;
    }

    return account;
}

async function updatePerson(user, data, file) {
    const updates = pickFields(data, [
        'firstName',
        'lastName',
        'phone'
    ]);

    let newImage;

    if (file) {
        newImage = await saveImage(
            file,
            'profiles'
        );

        updates.profileImage = newImage;
    }

    try {
        const result = await User.updateOne(
            {
                _id: user._id,
                role: user.role,
                isActive: true,
                updatedAt: user.updatedAt
            },
            {
                $set: updates
            },
            {
                runValidators: true
            }
        );

        if (!result.matchedCount) {
            throw createError(
                'El perfil ha cambiado. Intente nuevamente.',
                409
            );
        }

    } catch (error) {
        if (newImage && isKnownFailure(error)) {
            await deleteImage(newImage);
        }

        handleDatabaseError(error);
    }

    if (newImage) {
        await deleteImage(user.profileImage);
    }
}

async function validateEmail(email, userId) {
    const existingUser = await User.exists({
        email,
        _id: {
            $ne: userId
        }
    });

    if (existingUser) {
        throw createError(
            'El correo ya esta registrado.',
            409
        );
    }
}

async function updateCommerce(user, data, file) {
    const commerce = await findCommerce(
        user._id
    );

    const userUpdates = pickFields(data, [
        'phone',
        'email'
    ]);

    const commerceUpdates = pickFields(data, [
        'openingTime',
        'closingTime'
    ]);

    if (userUpdates.email !== undefined) {
        userUpdates.email = userUpdates.email
            .trim()
            .toLowerCase();

        await validateEmail(
            userUpdates.email,
            user._id
        );
    }

    let newLogo;
    let updatedCommerce;

    if (file) {
        newLogo = await saveImage(
            file,
            'commerces'
        );

        commerceUpdates.logo = newLogo;
    }

    try {
        if (Object.keys(commerceUpdates).length) {
            updatedCommerce = await Commerce.findOneAndUpdate(
                {
                    _id: commerce._id,
                    user: user._id,
                    updatedAt: commerce.updatedAt
                },
                {
                    $set: commerceUpdates
                },
                {
                    returnDocument: 'after',
                    runValidators: true
                }
            );

            if (!updatedCommerce) {
                throw createError(
                    'El comercio ha cambiado. Intente nuevamente.',
                    409
                );
            }
        }

        if (Object.keys(userUpdates).length) {
            const operation = {
                $set: userUpdates
            };

            if (
                userUpdates.email !== undefined &&
                userUpdates.email !== user.email
            ) {
                operation.$unset = {
                    resetPasswordTokenHash: 1,
                    resetPasswordTokenExpiresAt: 1
                };
            }

            const result = await User.updateOne(
                {
                    _id: user._id,
                    role: ROLES.COMMERCE,
                    isActive: true,
                    updatedAt: user.updatedAt
                },
                operation,
                {
                    runValidators: true
                }
            );

            if (!result.matchedCount) {
                throw createError(
                    'El perfil ha cambiado. Intente nuevamente.',
                    409
                );
            }
        }

    } catch (error) {
        if (isKnownFailure(error)) {
            let safeToDelete = !updatedCommerce;

            if (updatedCommerce) {
                try {
                    const rollback = await Commerce.updateOne(
                        {
                            _id: commerce._id,
                            updatedAt: updatedCommerce.updatedAt
                        },
                        {
                            $set: {
                                openingTime: commerce.openingTime,
                                closingTime: commerce.closingTime,
                                logo: commerce.logo
                            }
                        }
                    );

                    safeToDelete =
                        rollback.matchedCount === 1;

                } catch {
                    console.error(
                        'No se pudo revertir el perfil del comercio.'
                    );
                }
            }

            if (newLogo && safeToDelete) {
                await deleteImage(newLogo);
            }
        }

        handleDatabaseError(error);
    }

    if (newLogo) {
        await deleteImage(commerce.logo);
    }
}

async function updateAccount(
    userId,
    role,
    data,
    file
) {
    const allowedRoles = [
        ROLES.CLIENT,
        ROLES.DELIVERY,
        ROLES.COMMERCE
    ];

    if (!allowedRoles.includes(role)) {
        throw createError(
            'No tiene permisos para modificar este perfil.',
            403
        );
    }

    const user = await findUser(
        userId,
        role
    );

    if (role === ROLES.COMMERCE) {
        await updateCommerce(
            user,
            data,
            file
        );
    } else {
        await updatePerson(
            user,
            data,
            file
        );
    }

    return getAccount(userId, role);
}

module.exports = {
    getAccount,
    updateAccount
};