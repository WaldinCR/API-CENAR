
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import { setupSwagger } from "./config/swagger.js";
import apiRoutes from "./routes/index.routes.js";
import errorMiddleware from "./middlewares/error.middleware.js";
import { UPLOADS_DIR, serveUpload } from "./services/fileStorageService.js";

const app = express();

app.set("trust proxy", 1);

// Security and global middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

// Static files
app.use("/uploads", serveUpload, express.static(UPLOADS_DIR));

// Swagger documentation
setupSwagger(app);

// Health check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "ApiCenar API funcionando correctamente"
    });
});

// API routes
app.use("/api", apiRoutes);

// Global error handler (must be last)
app.use(errorMiddleware);

export default app;
