
import { body, param, query } from "express-validator";

export const listAddressesValidator = [
    query("city")
        .optional()
        .isString()
        .withMessage("city debe ser texto"),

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
        .isIn(["label","city","createdAt"])
        .withMessage("sortBy debe ser label, city, createdAt"),

    query("sortDirection")
        .optional()
        .isIn(["asc", "desc"])
        .withMessage("sortDirection debe ser asc o desc")
];

export const addressIdValidator = [
    param("id")
        .notEmpty()
        .withMessage("El ID de la dirección es requerido")
        .bail()
        .isMongoId()
        .withMessage("El ID de la dirección no es válido")
];

export const createAddressValidator = [
    body("label")
        .isString()
        .withMessage("El nombre de la dirección debe ser texto")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("El nombre de la dirección es requerido")
        .bail()
        .isLength({ max: 60 })
        .withMessage("El nombre de la dirección no puede superar los 60 caracteres"),

    body("street")
        .isString()
        .withMessage("La calle debe ser texto")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("La calle es requerida")
        .bail()
        .isLength({ max: 150 })
        .withMessage("La calle no puede superar los 150 caracteres"),

    body("sector")
        .isString()
        .withMessage("El sector debe ser texto")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("El sector es requerido")
        .bail()
        .isLength({ max: 100 })
        .withMessage("El sector no puede superar los 100 caracteres"),

    body("city")
        .isString()
        .withMessage("La ciudad debe ser texto")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("La ciudad es requerida")
        .bail()
        .isLength({ max: 100 })
        .withMessage("La ciudad no puede superar los 100 caracteres"),

    body("reference")
        .isString()
        .withMessage("La referencia debe ser texto")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("La referencia es requerida")
        .bail()
        .isLength({ max: 250 })
        .withMessage("La referencia no puede superar los 250 caracteres")
];

export const updateAddressValidator = [
    ...addressIdValidator,
    ...createAddressValidator
];
