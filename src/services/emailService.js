export function getEmailConfig() {
    const apiKey = process.env.BREVO_API_KEY;
    const fromEmail = process.env.MAIL_FROM_EMAIL;
    const fromName = process.env.MAIL_FROM_NAME || 'AppCenar';
    const baseUrl = process.env.APP_BASE_URL;

    if (!apiKey || !fromEmail || !baseUrl) {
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
        apiKey,
        fromEmail,
        fromName,
        baseUrl: url.href
    };
}

// Envia el correo con la API HTTP de Brevo
async function sendTokenEmail(
    email,
    token,
    route,
    subject,
    message
) {
    const config = getEmailConfig();

    const url = new URL(route, config.baseUrl);
    url.searchParams.set('token', token);

    let response;

    try {
        response = await fetch('https://api.brevo.com/v3/smtp/email', {
            method: 'POST',
            headers: {
                'api-key': config.apiKey,
                'content-type': 'application/json',
                accept: 'application/json'
            },
            body: JSON.stringify({
                sender: {
                    name: config.fromName,
                    email: config.fromEmail
                },
                to: [{ email }],
                subject,
                textContent: `${message}

${url.href}

Si no solicitaste esta accion, ignora este mensaje.`
            }),
            signal: AbortSignal.timeout(15000)
        });
    } catch (error) {
        const emailError = new Error(
            `No fue posible enviar el correo: ${error.message}`
        );

        emailError.status = 502;
        throw emailError;
    }

    if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        const emailError = new Error(
            `No fue posible enviar el correo: ${body.message || response.status}`
        );

        emailError.status = 502;
        throw emailError;
    }
}

export async function sendActivationEmail(email, token) {
    return sendTokenEmail(
        email,
        token,
        '/auth/activate',
        'Activa tu cuenta de AppCenar',
        'Abre el siguiente enlace para activar tu cuenta. El enlace expira en 24 horas.'
    );
}

export async function sendResetPasswordEmail(email, token) {
    return sendTokenEmail(
        email,
        token,
        '/auth/reset-password',
        'Restablece tu contrasena',
        'Abre el siguiente enlace para cambiar tu contrasena. El enlace expira en 30 minutos.'
    );
}