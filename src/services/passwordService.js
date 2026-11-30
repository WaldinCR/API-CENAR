const bcrypt = require('bcryptjs');

function validatePassword(password, confirmPassword) {
    if (
        typeof password !== 'string' ||
        password.length < 8 ||
        Buffer.byteLength(password, 'utf8') > 72
    ) {
        const error = new Error(
            'La contrasena debe tener al menos 8 caracteres y no superar 72 bytes.'
        );

        error.status = 400;

        throw error;
    }

    if (password !== confirmPassword) {
        const error = new Error(
            'Las contrasenas no coinciden.'
        );

        error.status = 400;

        throw error;
    }
}

async function hashPassword(password) {
    return bcrypt.hash(password, 12);
}

async function comparePassword(password, hash) {
    if (
        typeof password !== 'string' ||
        typeof hash !== 'string' ||
        Buffer.byteLength(password, 'utf8') > 72
    ) {
        return false;
    }

    return bcrypt.compare(password, hash);
}

module.exports = {
    validatePassword,
    hashPassword,
    comparePassword
};