
import { body, param, query } from "express-validator";

export const productIdValidator = [
    param("id")
        .isMongoId()
        .withMessage("El ID del producto no es válido")
];

const productFields = [
    body("name")
        .isString()
        .withMessage("El nombre debe ser texto")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("El nombre es requerido")
        .bail()
        .isLength({ max: 120 })
        .withMessage("El nombre no puede superar los 120 caracteres"),

    body("description")
        .isString()
        .withMessage("La descripción debe ser texto")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("La descripción es requerida")
        .bail()
        .isLength({ max: 500 })
        .withMessage("La descripción no puede superar los 500 caracteres"),

    body("price")
        .trim()
        .notEmpty()
        .withMessage("El precio es requerido")
        .bail()
        .matches(/^\d{1,7}(\.\d{1,2})?$/)
        .withMessage("El precio debe ser un número mayor o igual a 0 con hasta 2 decimales")
        .bail()
        .toFloat(),

    body("categoryId")
        .isMongoId()
        .withMessage("La categoría no es válida")
];

export const createProductValidator = [...productFields];

export const updateProductValidator = [
    ...productIdValidator,
    ...productFields
];

export const listProductsValidator = [
    query("categoryId")
        .optional()
        .isMongoId()
        .withMessage("categoryId no es válido"),

    query("search")
        .optional()
        .isString()
        .withMessage("search debe ser texto"),

    query("page")
        .optional()
        .isInt({ min: 1 })
        .withMessage("page debe ser un entero mayor que 0"),

    query("pageSize")
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage("pageSize debe ser un entero entre 1 y 100"),

    query("sortBy")
        .optional()
        .isIn(["name", "price", "createdAt"])
        .withMessage("sortBy debe ser name, price o createdAt"),

    query("sortDirection")
        .optional()
        .isIn(["asc", "desc"])
        .withMessage("sortDirection debe ser asc o desc")
];
