
const errorMiddleware = (err, req, res, next) => {
    console.error("API Error:", err);

    const statusCode = err.statusCode || err.status || 500;

    return res.status(statusCode).json({
        success: false,
        message: err.message || "Error interno del servidor"
    });
};

export default errorMiddleware;
