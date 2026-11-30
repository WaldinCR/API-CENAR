const nodemailer = require('nodemailer');

function getEmailConfig() {
    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT);
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const from = process.env.SMTP_FROM;
    const baseUrl = process.env.APP_BASE_URL;

    if (
        !host ||
        !Number.isInteger(port) ||
        port < 1 ||
        port > 65535 ||
        !from ||
        !baseUrl ||
        Boolean(user) !== Boolean(pass)
    ) {
        const error = new Error(
            'El servicio de correo no esta configurado.'
        );

        error.status = 503;

        throw error;
    }

    const url = new URL(baseUrl);

    if (!['http:', 'https:'].includes(url.protocol)) {
        throw new Error('APP_BASE_URL no es valida.');
    }

    return {
        host,
        port,
        user,
        pass,
        from,
        baseUrl: url.href
    };
}

async function sendTokenEmail(
    email,
    token,
    route,
    subject,
    message
) {
    const config = getEmailConfig();

    const transporter = nodemailer.createTransport({
        host: config.host,
        port: config.port,
        secure: config.port === 465,

        auth: config.user
            ? {
                user: config.user,
                pass: config.pass
            }
            : undefined
    });

    const url = new URL(
        route,
        config.baseUrl
    );

    url.searchParams.set('token', token);

    await transporter.sendMail({
        from: config.from,
        to: email,
        subject,
        text: `${message}\n\n${url.href}\n\nSi no solicitaste esta accion, ignora este mensaje.`
    });
}

async function sendActivationEmail(email, token) {
    return sendTokenEmail(
        email,
        token,
        '/auth/activate',
        'Activa tu cuenta de AppCenar',
        'Abre el siguiente enlace para activar tu cuenta. El enlace expira en 24 horas.'
    );
}

async function sendResetPasswordEmail(email, token) {
    return sendTokenEmail(
        email,
        token,
        '/auth/reset-password',
        'Restablece tu contrasena',
        'Abre el siguiente enlace para cambiar tu contrasena. El enlace expira en 30 minutos.'
    );
}

module.exports = {
    getEmailConfig,
    sendActivationEmail,
    sendResetPasswordEmail
};