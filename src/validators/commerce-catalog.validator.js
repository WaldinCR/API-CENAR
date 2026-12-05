
import { query, param } from "express-validator";

// GET /api/commerce-types
export const getCommerceTypesValidator = [
    query("page")
        .optional()
        .isInt({ min: 1 })
        .withMessage("page debe ser un entero mayor que 0"),

    query("pageSize")
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage("pageSize debe ser un entero entre 1 y 100"),

    query("search")
        .optional()
        .isString()
        .withMessage("search debe ser texto"),

    query("sortBy")
        .optional()
        .isString()
        .withMessage("sortBy debe ser texto"),

    query("sortDirection")
        .optional()
        .isIn(["asc", "desc"])
        .withMessage("sortDirection debe ser asc o desc")
];

// GET /api/commerce
export const getCommercesValidator = [
    query("commerceTypeId")
        .optional()
        .isMongoId()
        .withMessage("commerceTypeId no es válido"),

    query("page")
        .optional()
        .isInt({ min: 1 })
        .withMessage("page debe ser un entero mayor que 0"),

    query("pageSize")
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage("pageSize debe ser un entero entre 1 y 100"),

    query("search")
        .optional()
        .isString()
        .withMessage("search debe ser texto"),

    query("sortBy")
        .optional()
        .isString()
        .withMessage("sortBy debe ser texto"),

    query("sortDirection")
        .optional()
        .isIn(["asc", "desc"])
        .withMessage("sortDirection debe ser asc o desc")
];

// GET /api/commerce/:commerceId/catalog
export const getCommerceCatalogValidator = [
    param("commerceId")
        .notEmpty()
        .withMessage("commerceId es requerido")
        .bail()
        .isMongoId()
        .withMessage("commerceId no es válido")
];
