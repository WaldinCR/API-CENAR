
const errorMiddleware = (err, req, res, next) => {
    console.error("API Error:", err);

    const statusCode = err.statusCode || err.status || 500;

    return res.status(statusCode).json({
        success: false,
        message: statusCode >= 500
            ? "Error interno del servidor"
            : err.message
    });
};

export default errorMiddleware;
