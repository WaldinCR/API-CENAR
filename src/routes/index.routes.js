import { Router } from "express";

import authRoutes from "./authRoutes.js";
import accountRoutes from "./accountRoutes.js";
import adminDashboardRoutes from "./adminDashboardRoutes.js";
import adminUsersRoutes from "./adminUsersRoutes.js";

import addressRoutes from "./address.routes.js";
import configurationRoutes from "./configuration.routes.js";
import commerceCatalogRoutes from "./commerce-catalog.routes.js";
import favoriteRoutes from "./favorite.routes.js";
import orderRoutes from "./Order.routes.js";
import categoryRoutes from "./category.routes.js";
import productRoutes from "./product.routes.js";
import commerceTypeRoutes from "./commerceType.routes.js";

const router = Router();

router.use("/auth", authRoutes);

router.use("/account", accountRoutes);

router.use("/admin/dashboard", adminDashboardRoutes);
router.use("/admin/users", adminUsersRoutes);
router.use("/admin/commerce-types", commerceTypeRoutes);

router.use("/addresses", addressRoutes);
router.use("/configurations", configurationRoutes);
router.use("/orders", orderRoutes);
router.use("/favorites", favoriteRoutes);
router.use("/categories", categoryRoutes);
router.use("/products", productRoutes);

router.use("/", commerceCatalogRoutes);

export default router;
