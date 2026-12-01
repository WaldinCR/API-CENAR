
import {
    User,
    Commerce,
    ROLES
} from "../models/index.model.js";

import {
    comparePassword
} from "./passwordService.js";

import {
    generateAccessToken,
    verifyAccessToken
} from "./jwtService.js";

function createError(message, status) {
    const error = new Error(message);
    error.status = status;
    return error;
}

async function findUserByIdentifier(identifier) {
    const value = identifier.trim();

    if (value.includes("@")) {
        return User.findOne({
            email: value.toLowerCase()
        }).select("+password");
    }

    return User.findOne({
        userName: value
    })
        .collation({
            locale: "en",
            strength: 2
        })
        .select("+password");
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

export async function login(identifier, password) {
    const user = await findUserByIdentifier(identifier);

    if (
        !user ||
        !await comparePassword(password, user.password)
    ) {
        throw createError("Credenciales incorrectas.", 401);
    }

    if (!user.isActive) {
        throw createError("La cuenta se encuentra inactiva.", 403);
    }

    const result = formatUser(user);

    if (user.role === ROLES.COMMERCE) {
        const commerce = await Commerce.findOne({
            user: user._id
        }).lean();

        if (!commerce) {
            throw createError("El comercio no esta disponible.", 403);
        }

        result.commerceId = commerce._id.toString();
        result.name = commerce.name;
    } else {
        result.name = [
            user.firstName,
            user.lastName
        ].filter(Boolean).join(" ");
    }

    const token = generateAccessToken(user);
    const payload = verifyAccessToken(token);

    return {
        token,
        tokenType: "Bearer",
        expiresAt: new Date(payload.exp * 1000).toISOString(),
        user: result
    };
}
