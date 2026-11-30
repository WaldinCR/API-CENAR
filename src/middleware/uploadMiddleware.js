const multer = require('multer');

const allowedTypes = new Set([
    'image/jpeg',
    'image/png',
    'image/webp'
]);

const upload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1,
        fields: 20,
        fieldSize: 16 * 1024
    },

    fileFilter(req, file, callback) {
        if (!allowedTypes.has(file.mimetype)) {
            const error = new Error(
                'Solo se permiten imagenes JPG, PNG y WEBP.'
            );

            error.status = 415;

            return callback(error);
        }

        return callback(null, true);
    }
});

function single(field) {
    return (req, res, next) => {
        upload.single(field)(req, res, error => {
            if (!error) {
                return next();
            }

            if (error.code === 'LIMIT_FILE_SIZE') {
                return res.status(413).json({
                    message: 'La imagen no puede superar 5 MB.'
                });
            }

            return res.status(error.status || 400).json({
                message: error instanceof multer.MulterError
                    ? 'Archivo o formulario no valido.'
                    : 'Formato de imagen no permitido.'
            });
        });
    };
}

module.exports = {
    single
};