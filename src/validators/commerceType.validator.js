
import { body, param, query } from "express-validator";

export const commerceTypeIdValidator = [
    param("id")
        .isMongoId()
        .withMessage("El ID del tipo de comercio no es válido")
];

const commerceTypeFields = [
    body("name")
        .isString()
        .withMessage("El nombre debe ser texto")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("El nombre es requerido")
        .bail()
        .isLength({ max: 80 })
        .withMessage("El nombre no puede superar los 80 caracteres"),

    body("description")
        .optional()
        .isString()
        .withMessage("La descripción debe ser texto")
        .bail()
        .trim()
        .isLength({ max: 250 })
        .withMessage("La descripción no puede superar los 250 caracteres")
];

export const createCommerceTypeValidator = [...commerceTypeFields];

export const updateCommerceTypeValidator = [
    ...commerceTypeIdValidator,
    ...commerceTypeFields
];

export const listCommerceTypesValidator = [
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
        .isIn(["name", "createdAt"])
        .withMessage("sortBy debe ser name o createdAt"),

    query("sortDirection")
        .optional()
        .isIn(["asc", "desc"])
        .withMessage("sortDirection debe ser asc o desc")
];
