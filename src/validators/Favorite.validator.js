
import { body, param, query } from "express-validator";
import mongoose from "mongoose";

export const createFavoriteValidator = [
body("commerceId")
    .isString()
    .withMessage("El ID del comercio debe ser una cadena de texto")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("El ID del comercio es obligatorio")
    .bail()
    .custom((value) => {
        if (!mongoose.Types.ObjectId.isValid(value)) {
            throw new Error("El ID del comercio no es válido");
        }

        return true;
    })
        .trim()
        .notEmpty()
        .withMessage("El ID del comercio es obligatorio")
        .custom((value) => {
            if (!mongoose.Types.ObjectId.isValid(value)) {
                throw new Error("El ID del comercio no es válido");
            }

            return true;
        })
];

export const deleteFavoriteValidator = [
        param("commerceId")
            .notEmpty()
            .withMessage("El ID del comercio es obligatorio")
            .bail()
            .custom((value) => {
                if (!mongoose.Types.ObjectId.isValid(value)) {
                    throw new Error("El ID del comercio no es válido");
                }

                return true;
            })
        .notEmpty()
        .withMessage("El ID del comercio es obligatorio")
        .custom((value) => {
            if (!mongoose.Types.ObjectId.isValid(value)) {
                throw new Error("El ID del comercio no es válido");
            }

            return true;
        })
];

export const getFavoritesValidator = [
    query("page")
        .optional()
        .isInt({ min: 1 })
        .withMessage("La página debe ser un número entero mayor que 0"),

    query("pageSize")
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage("El tamaño de página debe estar entre 1 y 100")
];
