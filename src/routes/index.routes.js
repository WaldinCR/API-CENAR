
import { Router } from "express";
import authRoutes from "./authRoutes.js";
import addressRoutes from "./address.routes.js";
import configurationRoutes from "./Configuration.routes.js";
import { authenticate, requireRole } from "../middleware/authMiddleware.js";
import { ROLES } from "../models/index.model.js";

const router = Router();

// Rutas públicas
router.use("/auth", authRoutes);

// Rutas protegidas
router.use("/addresses", authenticate, requireRole(ROLES.CLIENT), addressRoutes);
router.use("/configurations", configurationRoutes);

export default router;
