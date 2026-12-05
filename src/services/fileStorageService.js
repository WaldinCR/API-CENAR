import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const UPLOADS_DIR = path.resolve(
    process.env.UPLOADS_DIR ||
    path.join(__dirname, '../../public/uploads')
);

const signatures = {
    'image/jpeg': {
        extension: '.jpg',
        matches: buffer => buffer.subarray(0, 3)
            .equals(Buffer.from([0xff, 0xd8, 0xff]))
    },

    'image/png': {
        extension: '.png',
        matches: buffer => buffer.subarray(0, 8)
            .equals(Buffer.from([
                0x89, 0x50, 0x4e, 0x47,
                0x0d, 0x0a, 0x1a, 0x0a
            ]))
    },

    'image/webp': {
        extension: '.webp',
        matches: buffer =>
            buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
            buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    }
};

export async function saveImage(file, folder) {
    if (!file || !Buffer.isBuffer(file.buffer)) {
        const error = new Error(
            'Debe seleccionar una imagen.'
        );

        error.status = 400;
        throw error;
    }

    const signature = signatures[file.mimetype];

    if (!signature || !signature.matches(file.buffer)) {
        const error = new Error(
            'El contenido de la imagen no es valido.'
        );

        error.status = 415;
        throw error;
    }

    if (!/^[a-zA-Z0-9_-]+$/.test(folder)) {
        throw new Error('Directorio no valido.');
    }

    const directory = path.join(UPLOADS_DIR, folder);
    const fileName = `${crypto.randomUUID()}${signature.extension}`;

    await fs.mkdir(directory, { recursive: true });

    await fs.writeFile(
        path.join(directory, fileName),
        file.buffer,
        { flag: 'wx' }
    );

    return `/uploads/${folder}/${fileName}`;
}

export async function deleteImage(publicPath) {
    if (
        typeof publicPath !== 'string' ||
        !publicPath.startsWith('/uploads/')
    ) {
        return;
    }

    const relative = publicPath.slice('/uploads/'.length);

    const target = path.resolve(UPLOADS_DIR, relative);

    if (!target.startsWith(UPLOADS_DIR + path.sep)) {
        return;
    }

    await fs.unlink(target).catch(() => {});
}

export { UPLOADS_DIR };