const crypto = require('crypto');

function hashToken(token) {
    return crypto
        .createHash('sha256')
        .update(token)
        .digest('hex');
}

function generateToken(durationMs) {
    if (
        !Number.isSafeInteger(durationMs) ||
        durationMs <= 0
    ) {
        throw new Error(
            'La duracion del token no es valida.'
        );
    }

    const token = crypto.randomBytes(32).toString('hex');

    return {
        token,
        hash: hashToken(token),
        expiresAt: new Date(
            Date.now() + durationMs
        )
    };
}

function generateActivationToken() {
    return generateToken(
        24 * 60 * 60 * 1000
    );
}

function generateResetPasswordToken() {
    return generateToken(
        30 * 60 * 1000
    );
}

function isValidToken(token) {
    return typeof token === 'string' &&
        /^[a-f0-9]{64}$/.test(token);
}

module.exports = {
    hashToken,
    generateToken,
    generateActivationToken,
    generateResetPasswordToken,
    isValidToken
};