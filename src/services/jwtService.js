
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { ROLES } from '../models/constants.model.js';

function getSecret() {
    const secret = process.env.JWT_SECRET;

    if (
        typeof secret !== 'string' ||
        Buffer.byteLength(secret, 'utf8') < 32
    ) {
        const error = new Error(
            'JWT_SECRET no esta configurado correctamente.'
        );

        error.status = 500;
        throw error;
    }

    return secret;
}

export function getPasswordVersion(passwordHash) {
    return crypto
        .createHmac('sha256', getSecret())
        .update(`password-version:${passwordHash}`)
        .digest('hex');
}

export function generateAccessToken(user) {
    if (
        !user._id ||
        !user.password ||
        !Object.values(ROLES).includes(user.role)
    ) {
        throw new Error(
            'No se puede generar el token del usuario.'
        );
    }

    return jwt.sign(
        {
            role: user.role,
            passwordVersion: getPasswordVersion(user.password)
        },
        getSecret(),
        {
            algorithm: 'HS256',
            subject: user._id.toString(),
            expiresIn: process.env.JWT_EXPIRES_IN || '1h',
            issuer: 'api-cenar',
            audience: 'api-cenar'
        }
    );
}

export function verifyAccessToken(token) {
    return jwt.verify(
        token,
        getSecret(),
        {
            algorithms: ['HS256'],
            issuer: 'api-cenar',
            audience: 'api-cenar'
        }
    );
}
