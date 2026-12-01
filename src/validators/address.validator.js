
import { body, param } from "express-validator";

export const addressIdValidator = [
    param("id")
        .notEmpty()
        .withMessage("El ID de la dirección es requerido")
        .isMongoId()
        .withMessage("El ID de la dirección no es válido")
];

export const createAddressValidator = [
    body("label")
        .trim()
        .notEmpty()
        .withMessage("El nombre de la dirección es requerido"),

    body("street")
        .trim()
        .notEmpty()
        .withMessage("La calle es requerida"),

    body("sector")
        .trim()
        .notEmpty()
        .withMessage("El sector es requerido"),

    body("city")
        .trim()
        .notEmpty()
        .withMessage("La ciudad es requerida"),

    body("reference")
        .trim()
        .notEmpty()
        .withMessage("La referencia es requerida")
];

export const updateAddressValidator = [
    ...addressIdValidator,
    ...createAddressValidator
];
