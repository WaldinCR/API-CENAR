
import { param, body } from "express-validator";

export const getConfigurationByKeyValidator = [
    param("key")
        .trim()
        .notEmpty()
        .withMessage("La clave de configuración es requerida")
        .isLength({ max: 50 })
        .withMessage("La clave no puede superar los 50 caracteres")
];

export const updateConfigurationValidator = [
    param("key")
        .trim()
        .notEmpty()
        .withMessage("La clave de configuración es requerida")
        .isLength({ max: 50 })
        .withMessage("La clave no puede superar los 50 caracteres"),

    body("value")
        .exists()
        .withMessage("El valor es requerido")
        .bail()
        .notEmpty()
        .withMessage("El valor no puede estar vacío")
        .bail()
        .isString()
        .withMessage("El valor debe enviarse como texto")
        .bail()
        .trim()
        .isLength({ max: 100 })
        .withMessage("El valor no puede superar los 100 caracteres")
];
