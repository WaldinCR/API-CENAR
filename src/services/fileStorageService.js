import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const UPLOADS_DIR = path.resolve(
    process.env.UPLOADS_DIR ||
    path.join(__dirname, '../../public/uploads')
);

const BUCKET_NAME = 'uploads';
const UPLOAD_PATH = /^\/[a-z0-9-]+\/[a-z0-9-]+\.(jpg|png|webp)$/i;

// Las imagenes se guardan en MongoDB (GridFS), igual que en la app, para que no se pierdan al redesplegar
function getBucket() {
    return new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
        bucketName: BUCKET_NAME
    });
}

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

    if (!/^[a-z0-9-]+$/.test(folder)) {
        throw new Error('Directorio no valido.');
    }

    const fileName = `${folder}/${crypto.randomUUID()}${signature.extension}`;

    await new Promise((resolve, reject) => {
        getBucket()
            .openUploadStream(fileName, {
                metadata: { contentType: file.mimetype }
            })
            .once('finish', resolve)
            .once('error', reject)
            .end(file.buffer);
    });

    return `/uploads/${fileName}`;
}

export async function deleteImage(publicPath) {
    if (
        typeof publicPath !== 'string' ||
        !publicPath.startsWith('/uploads/')
    ) {
        return;
    }

    const relative = publicPath.slice('/uploads/'.length);

    const bucket = getBucket();
    const files = await bucket.find({ filename: relative }).toArray();

    await Promise.all(
        files.map(stored => bucket.delete(stored._id).catch(() => {}))
    );

    const target = path.resolve(UPLOADS_DIR, relative);

    if (!target.startsWith(UPLOADS_DIR + path.sep)) {
        return;
    }

    await fs.unlink(target).catch(() => {});
}

export async function serveUpload(req, res, next) {
    if (!['GET', 'HEAD'].includes(req.method) || !UPLOAD_PATH.test(req.path)) {
        return next();
    }

    try {
        const bucket = getBucket();
        const [stored] = await bucket
            .find({ filename: req.path.slice(1) })
            .limit(1)
            .toArray();

        if (!stored) {
            return next();
        }

        res.set({
            'Content-Type': stored.metadata?.contentType || 'application/octet-stream',
            'Content-Length': stored.length,
            'Cache-Control': 'public, max-age=31536000, immutable'
        });

        if (req.method === 'HEAD') {
            return res.end();
        }

        bucket
            .openDownloadStream(stored._id)
            .once('error', next)
            .pipe(res);
    } catch (error) {
        next(error);
    }
}

export { UPLOADS_DIR };