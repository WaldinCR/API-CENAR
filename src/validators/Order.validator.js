import { body } from "express-validator";

export const createOrderValidator = [
    body("addressId")
        .exists({ checkFalsy: true })
        .withMessage("La dirección es requerida")
        .bail()
        .isString()
        .withMessage("El ID de dirección debe ser texto")
        .bail()
        .trim()
        .isMongoId()
        .withMessage("El ID de dirección no es válido"),

    body("items")
        .exists()
        .withMessage("Los productos son requeridos")
        .bail()
        .isArray({ min: 1 })
        .withMessage("El pedido debe contener al menos un producto"),

    body("items.*.productId")
        .exists({ checkFalsy: true })
        .withMessage("El ID del producto es requerido")
        .bail()
        .isString()
        .withMessage("El ID del producto debe ser texto")
        .bail()
        .trim()
        .isMongoId()
        .withMessage("El ID del producto no es válido"),

    body("items.*.quantity")
        .exists()
        .withMessage("La cantidad es requerida")
        .bail()
        .isInt({ min: 1 })
        .withMessage("La cantidad debe ser un entero mayor que cero")
        .toInt()
];
