
import { body, param } from "express-validator";

export const categoryIdValidator = [
    param("id")
        .isMongoId()
        .withMessage("El ID de la categoría no es válido")
];

const categoryFields = [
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
        .isString()
        .withMessage("La descripción debe ser texto")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("La descripción es requerida")
        .bail()
        .isLength({ max: 250 })
        .withMessage("La descripción no puede superar los 250 caracteres")
];

export const createCategoryValidator = [...categoryFields];

export const updateCategoryValidator = [
    ...categoryIdValidator,
    ...categoryFields
];
