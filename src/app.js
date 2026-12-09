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

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

app.use("/uploads", serveUpload, express.static(UPLOADS_DIR));

setupSwagger(app);

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "ApiCenar API funcionando correctamente"
    });
});

app.use("/api", apiRoutes);

app.use(errorMiddleware);

export default app;
