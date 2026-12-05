
import { body, param } from "express-validator";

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
