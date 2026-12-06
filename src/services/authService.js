import mongoose from "mongoose";

import {
    User,
    Commerce,
    CommerceType,
    ROLES
} from "../models/index.model.js";

import {
    validatePassword,
    hashPassword,
    comparePassword
} from "./passwordService.js";

import {
    generateAccessToken,
    verifyAccessToken
} from "./jwtService.js";

import {
    hashToken,
    generateActivationToken,
    generateResetPasswordToken,
    isValidToken
} from "./tokenService.js";

import {
    getEmailConfig,
    sendActivationEmail,
    sendResetPasswordEmail
} from "./emailService.js";

import {
    saveImage,
    deleteImage
} from "./fileStorageService.js";

function createError(message, status) {
    const error = new Error(message);

    error.status = status;

    return error;
}

async function findUserByIdentifier(identifier) {
    const value = identifier.trim();

    if (value.includes('@')) {
        return User.findOne({
            email: value.toLowerCase()
        }).select('+password');
    }

    return User.findOne({
        userName: value
    }).collation({
        locale: 'en',
        strength: 2
    }).select('+password');
}

async function validateUniqueUser(email, userName) {
    const existingEmail = await User.exists({
        email: email.trim().toLowerCase()
    });

    if (existingEmail) {
        throw createError(
            'El correo ya esta registrado.',
            409
        );
    }

    const existingUserName = await User.exists({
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

function formatUser(user) {
    return {
        id: user._id.toString(),
        firstName: user.firstName,
        lastName: user.lastName,
        userName: user.userName,
        email: user.email,
        phone: user.phone,
        profileImage: user.profileImage,
        role: user.role,
        isActive: user.isActive,
        isAvailable: user.isAvailable
    };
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

async function login(identifier, password) {
    const user = await findUserByIdentifier(
        identifier
    );

    if (
        !user ||
        !await comparePassword(password, user.password)
    ) {
        throw createError(
            'Credenciales incorrectas.',
            401
        );
    }

    if (!user.isActive) {
        throw createError(
            'Su cuenta está inactiva. Revise su correo para activarla o contacte a un administrador.',
            401
        );
    }

    const result = formatUser(user);

    if (user.role === ROLES.COMMERCE) {
        const commerce = await Commerce.findOne({
            user: user._id
        }).lean();

        if (!commerce) {
            throw createError(
                'El comercio no esta disponible.',
                401
            );
        }

        result.commerceId = commerce._id.toString();
        result.name = commerce.name;
    } else {
        result.name = [
            user.firstName,
            user.lastName
        ].filter(Boolean).join(' ');
    }

    const token = generateAccessToken(user);

    const payload = verifyAccessToken(token);

    return {
        token,
        tokenType: 'Bearer',
        expiresAt: new Date(
            payload.exp * 1000
        ).toISOString(),
        user: result
    };
}

async function notifyActivation(email, token) {
    try {
        await sendActivationEmail(email, token);

        return true;

    } catch {
        console.error(
            'No se pudo enviar el correo de activacion.'
        );

        return false;
    }
}

async function registerPerson(data, file, role) {
    if (![ROLES.CLIENT, ROLES.DELIVERY].includes(role)) {
        throw createError(
            'Rol no permitido.',
            400
        );
    }

    validatePassword(
        data.password,
        data.confirmPassword
    );

    await validateUniqueUser(
        data.email,
        data.userName
    );

    getEmailConfig();

    const activation = generateActivationToken();

    const password = await hashPassword(
        data.password
    );

    const profileImage = await saveImage(
        file,
        'profiles'
    );

    let user;

    try {
        user = await User.create({
            firstName: data.firstName,
            lastName: data.lastName,
            userName: data.userName,
            email: data.email,
            phone: data.phone,
            password,
            profileImage,
            role,
            isActive: false,
            isDefault: false,
            activationTokenHash: activation.hash,
            activationTokenExpiresAt: activation.expiresAt
        });

    } catch (error) {
        if (
            error.code === 11000 ||
            error.name === 'ValidationError'
        ) {
            await deleteImage(profileImage);
        }

        handleDatabaseError(error);
    }

    const activationEmailSent = await notifyActivation(
        user.email,
        activation.token
    );

    return {
        user: formatUser(user),
        activationEmailSent
    };
}

async function registerClient(data, file) {
    return registerPerson(
        data,
        file,
        ROLES.CLIENT
    );
}

async function registerDelivery(data, file) {
    return registerPerson(
        data,
        file,
        ROLES.DELIVERY
    );
}

async function registerCommerce(data, file) {
    validatePassword(
        data.password,
        data.confirmPassword
    );

    await validateUniqueUser(
        data.email,
        data.userName
    );

    if (!mongoose.isObjectIdOrHexString(
        data.commerceTypeId
    )) {
        throw createError(
            'Tipo de comercio no valido.',
            400
        );
    }

    const commerceType = await CommerceType.findById(
        data.commerceTypeId
    );

    if (!commerceType) {
        throw createError(
            'El tipo de comercio no existe.',
            404
        );
    }

    getEmailConfig();

    const activation = generateActivationToken();

    const password = await hashPassword(
        data.password
    );

    const logo = await saveImage(
        file,
        'commerces'
    );

    let user;
    let commerce;

    try {
        user = await User.create({
            userName: data.userName,
            email: data.email,
            phone: data.phone,
            password,
            role: ROLES.COMMERCE,
            isActive: false,
            isDefault: false,
            activationTokenHash: activation.hash,
            activationTokenExpiresAt: activation.expiresAt
        });

        commerce = await Commerce.create({
            user: user._id,
            name: data.name,
            logo,
            openingTime: data.openingTime,
            closingTime: data.closingTime,
            commerceType: commerceType._id
        });

    } catch (error) {
        if (
            error.code === 11000 ||
            error.name === 'ValidationError'
        ) {
            if (user) {
                await User.deleteOne({
                    _id: user._id,
                    isActive: false
                });
            }

            await deleteImage(logo);
        }

        handleDatabaseError(error);
    }

    const activationEmailSent = await notifyActivation(
        user.email,
        activation.token
    );

    return {
        user: formatUser(user),
        commerce: commerce.toJSON(),
        activationEmailSent
    };
}

async function getCommerceTypes() {
    const types = await CommerceType.find()
        .select('name icon description')
        .sort({ name: 1 });

    return types.map(type => type.toJSON());
}

async function confirmEmail(token) {
    if (!isValidToken(token)) {
        throw createError(
            'Token de activacion no valido.',
            400
        );
    }

    const user = await User.findOneAndUpdate(
        {
            activationTokenHash: hashToken(token),
            activationTokenExpiresAt: {
                $gt: new Date()
            },
            isActive: false
        },
        {
            $set: {
                isActive: true
            },
            $unset: {
                activationTokenHash: 1,
                activationTokenExpiresAt: 1
            }
        },
        {
            returnDocument: 'after'
        }
    );

    if (!user) {
        throw createError(
            'El token es invalido, ha expirado o ya fue utilizado.',
            400
        );
    }

    return formatUser(user);
}

async function forgotPassword(identifier) {
    getEmailConfig();

    const user = await findUserByIdentifier(
        identifier
    );

    if (!user) {
        return;
    }

    const reset = generateResetPasswordToken();

    const result = await User.updateOne(
        {
            _id: user._id,
            email: user.email
        },
        {
            $set: {
                resetPasswordTokenHash: reset.hash,
                resetPasswordTokenExpiresAt: reset.expiresAt
            }
        }
    );

    if (!result.matchedCount) {
        return;
    }

    try {
        await sendResetPasswordEmail(
            user.email,
            reset.token
        );

    } catch {
        await User.updateOne(
            {
                _id: user._id,
                resetPasswordTokenHash: reset.hash
            },
            {
                $unset: {
                    resetPasswordTokenHash: 1,
                    resetPasswordTokenExpiresAt: 1
                }
            }
        );

        console.error(
            'No se pudo enviar el correo de recuperacion.'
        );
    }
}

async function resetPassword(
    token,
    password,
    confirmPassword
) {
    validatePassword(
        password,
        confirmPassword
    );

    if (!isValidToken(token)) {
        throw createError(
            'Token de recuperacion no valido.',
            400
        );
    }

    const filter = {
        resetPasswordTokenHash: hashToken(token),
        resetPasswordTokenExpiresAt: {
            $gt: new Date()
        }
    };

    if (!await User.exists(filter)) {
        throw createError(
            'El token es invalido, ha expirado o ya fue utilizado.',
            400
        );
    }

    const newPassword = await hashPassword(
        password
    );

    const user = await User.findOneAndUpdate(
        {
            resetPasswordTokenHash: hashToken(token),
            resetPasswordTokenExpiresAt: {
                $gt: new Date()
            }
        },
        {
            $set: {
                password: newPassword
            },
            $unset: {
                resetPasswordTokenHash: 1,
                resetPasswordTokenExpiresAt: 1
            }
        },
        {
            returnDocument: 'after'
        }
    );

    if (!user) {
        throw createError(
            'El token es invalido, ha expirado o ya fue utilizado.',
            400
        );
    }
}

async function resendActivation(identifier) {
    getEmailConfig();

    const user = await findUserByIdentifier(
        identifier
    );

    if (!user || user.isActive) {
        return;
    }

    const activation = generateActivationToken();

    const result = await User.updateOne(
        {
            _id: user._id,
            email: user.email,
            isActive: false,
            activationTokenHash: {
                $type: 'string'
            }
        },
        {
            $set: {
                activationTokenHash: activation.hash,
                activationTokenExpiresAt: activation.expiresAt
            }
        }
    );

    if (result.matchedCount) {
        await notifyActivation(
            user.email,
            activation.token
        );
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