import nodemailer from 'nodemailer';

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

// Transporte de Nodemailer que entrega por la API HTTPS de Brevo (Railway bloquea SMTP)
function createBrevoTransport(apiKey) {
    return {
        name: 'brevo-api',
        version: '1.0.0',
        send(mail, callback) {
            mail.normalize(async (normalizeError, data) => {
                if (normalizeError) {
                    return callback(normalizeError);
                }

                try {
                    const toContact = ({ name, address }) =>
                        name ? { name, email: address } : { email: address };
                    const recipients = [].concat(data.to || []).map(toContact);

                    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
                        method: 'POST',
                        headers: {
                            'api-key': apiKey,
                            'content-type': 'application/json',
                            accept: 'application/json'
                        },
                        body: JSON.stringify({
                            sender: toContact(data.from),
                            to: recipients,
                            subject: data.subject,
                            textContent: data.text
                        }),
                        signal: AbortSignal.timeout(15000)
                    });

                    const body = await response.json().catch(() => ({}));

                    if (!response.ok) {
                        return callback(new Error(body.message || `Brevo respondio ${response.status}`));
                    }

                    callback(null, {
                        envelope: {
                            from: data.from.address,
                            to: recipients.map(recipient => recipient.email)
                        },
                        messageId: body.messageId
                    });
                } catch (error) {
                    callback(error);
                }
            });
        }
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

    const url = new URL(route, config.baseUrl);
    url.searchParams.set('token', token);

    const transporter = nodemailer.createTransport(
        createBrevoTransport(config.apiKey)
    );

    try {
        await transporter.sendMail({
            from: {
                name: config.fromName,
                address: config.fromEmail
            },
            to: email,
            subject,
            text: `${message}\n\n${url.href}\n\nSi no solicitaste esta accion, ignora este mensaje.`
        });
    } catch (error) {
        const emailError = new Error(
            `No fue posible enviar el correo: ${error.message}`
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