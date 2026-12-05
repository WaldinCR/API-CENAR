
import mongoose from "mongoose";

import {
    Order,
    Product,
    Address,
    Commerce,
    User,
    ROLES,
    ORDER_STATUS
} from "../models/index.model.js";

import configurationService from "./Configuration.service.js";

import {
    getPaginationOptions,
    createPaginationResponse
} from "../utils/pagination.js";

import { getSortOptions } from "../utils/apiFeatures.js";

class OrderService {

    // Validar estados oficiales de los pedidos
    validateOrderStatus(status) {
        if (
            status &&
            !Object.values(ORDER_STATUS).includes(status)
        ) {
            const error = new Error(
                "Estado de pedido inválido. Los estados permitidos son: Pending, InProgress y Completed"
            );

            error.statusCode = 400;
            throw error;
        }
    }

    // Crear un pedido
    async create(clientId, orderData) {
        const { addressId, items } = orderData;

        // Validar dirección
        if (!mongoose.Types.ObjectId.isValid(addressId)) {
            const error = new Error("ID de dirección inválido");
            error.statusCode = 400;
            throw error;
        }

        // Validar que exista al menos un producto
        if (!Array.isArray(items) || items.length === 0) {
            const error = new Error(
                "El pedido debe contener al menos un producto"
            );
            error.statusCode = 400;
            throw error;
        }

        // Validar productos y cantidades
            for (const item of items) {
        if (!item || typeof item !== "object") {
            const error = new Error("Producto inválido en el pedido");
            error.statusCode = 400;
            throw error;
        }

        if (!mongoose.Types.ObjectId.isValid(item.productId)) {
            const error = new Error("ID de producto inválido");
            error.statusCode = 400;
            throw error;
        }

        if (
            !Number.isInteger(item.quantity) ||
            item.quantity <= 0
        ) {
            const error = new Error(
                "La cantidad debe ser un entero mayor que cero"
            );
            error.statusCode = 400;
            throw error;
        }
    }

        // Verificar que la dirección pertenezca al cliente
        const address = await Address.findOne({
            _id: addressId,
            client: clientId
        });

        if (!address) {
            const error = new Error(
                "Dirección no encontrada o no pertenece al cliente"
            );
            error.statusCode = 404;
            throw error;
        }

        // Obtener los productos activos
        const productIds = items.map(item => item.productId);

        if (new Set(productIds.map(String)).size !== productIds.length) {
            const error = new Error(
                "No se puede repetir el mismo producto en el pedido"
            );
            error.statusCode = 400;
            throw error;
        }

        const products = await Product.find({
            _id: { $in: productIds },
            isActive: true
        });

        if (products.length !== new Set(productIds.map(String)).size) {
            const error = new Error(
                "Uno o más productos no existen o no están disponibles"
            );
            error.statusCode = 404;
            throw error;
        }

        // Verificar que todos pertenezcan al mismo comercio
        const commerceIds = [
            ...new Set(products.map(product => product.commerce.toString()))
        ];

        if (commerceIds.length !== 1) {
            const error = new Error(
                "Todos los productos deben pertenecer al mismo comercio"
            );
            error.statusCode = 400;
            throw error;
        }

        const commerceId = commerceIds[0];

        // Verificar que el comercio exista
        const commerce = await Commerce.findById(commerceId);

        const commerceUserActive = commerce && await User.exists({
            _id: commerce.user,
            role: ROLES.COMMERCE,
            isActive: true
        });

        if (!commerceUserActive) {
            const error = new Error("Comercio no encontrado");
            error.statusCode = 404;
            throw error;
        }

        // Preparar los detalles del pedido
        let subtotal = 0;

        const orderItems = items.map(item => {
            const product = products.find(
                product => product._id.toString() === item.productId.toString()
            );

            const itemSubtotal = product.price * item.quantity;
            subtotal += itemSubtotal;

            return {
                product: product._id,
                name: product.name,
                image: product.image,
                price: product.price,
                quantity: item.quantity
            };
        });

        // Redondear subtotal a dos decimales
        subtotal = Math.round(
            (subtotal + Number.EPSILON) * 100
        ) / 100;

        // Obtener ITBIS vigente
        const itbisPercentage =
            await configurationService.getItbisPercentage();

        const itbisAmount = Math.round(
            (subtotal * itbisPercentage / 100 + Number.EPSILON) * 100
        ) / 100;

        const total = Math.round(
            (subtotal + itbisAmount + Number.EPSILON) * 100
        ) / 100;

        // Guardar una copia de la dirección
        const deliveryAddress = {
            label: address.label,
            street: address.street,
            sector: address.sector,
            city: address.city,
            reference: address.reference
        };

        // Crear pedido
        const order = await Order.create({
            client: clientId,
            commerce: commerce._id,
            address: address._id,
            deliveryAddress,
            items: orderItems,
            subtotal,
            itbisPercentage,
            itbisAmount,
            total,
            status: ORDER_STATUS.PENDING
        });

        return order;
    }

    // Obtener pedidos del cliente autenticado
    async getMyOrders(clientId, query = {}) {
        const { page, pageSize, skip, limit } =
            getPaginationOptions(query);

        const filter = {
            client: clientId
        };

            // Validar y filtrar por estado
            this.validateOrderStatus(query.status);

            if (query.status) {
                filter.status = query.status;
            }

        // Ordenamiento permitido
        const sortOptions = getSortOptions(query, [
            "createdAt",
            "total",
            "status"
        ]);

        const sort = {
            createdAt: -1,
            ...sortOptions
        };

        const [orders, total] = await Promise.all([
            Order.find(filter)
                .select("commerce status total items createdAt")
                .populate({
                    path: "commerce",
                    select: "name logo"
                })
                .sort(sort)
                .skip(skip)
                .limit(limit)
                .lean(),

            Order.countDocuments(filter)
        ]);

        // Preparar los datos de respuesta
        const data = orders.map(order => ({
            id: order._id,
            commerce: order.commerce
                ? {
                    name: order.commerce.name,
                    logo: order.commerce.logo
                }
                : null,
            status: order.status,
            total: order.total,
            itemCount: (order.items || []).reduce(
                (sum, item) => sum + item.quantity,
                0
            ),
            createdAt: order.createdAt
        }));

        return createPaginationResponse({
            data,
            total,
            page,
            pageSize
        });
    }


    // Obtener detalle de un pedido del cliente
    async getMyOrderById(clientId, orderId) {
        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            const error = new Error("ID de pedido inválido");
            error.statusCode = 400;
            throw error;
        }

        const order = await Order.findOne({
            _id: orderId,
            client: clientId
        })
            .populate({
                path: "commerce",
                select: "name logo"
            })
            .populate({
                path: "items.product",
                select: "name image"
            })
            .lean();

        if (!order) {
            const error = new Error("Pedido no encontrado");
            error.statusCode = 404;
            throw error;
        }

        return {
            id: order._id,
            commerce: order.commerce,
            status: order.status,
            items: order.items,
            subtotal: order.subtotal,
            itbisPercentage: order.itbisPercentage,
            itbisAmount: order.itbisAmount,
            total: order.total,
            createdAt: order.createdAt
        };
    }

    // Obtener pedidos del comercio autenticado
    async getCommerceOrders(userId, query = {}) {
        const { page, pageSize, skip, limit } =
            getPaginationOptions(query);

        // Buscar el comercio asociado al usuario autenticado
        const commerce = await Commerce.findOne({
            user: userId
        });

        if (!commerce) {
            const error = new Error("Comercio no encontrado");
            error.statusCode = 404;
            throw error;
        }

        const filter = {
            commerce: commerce._id
        };

            // Validar y filtrar por estado
            this.validateOrderStatus(query.status);

            if (query.status) {
                filter.status = query.status;
            }
        // Ordenamiento permitido
        const sortOptions = getSortOptions(query, [
            "createdAt",
            "total",
            "status"
        ]);

        const sort = {
            createdAt: -1,
            ...sortOptions
        };

        const [orders, total] = await Promise.all([
            Order.find(filter)
                .select("client status total items createdAt")
                .populate({
                    path: "client",
                    select: "firstName lastName profileImage phone"
                })
                .sort(sort)
                .skip(skip)
                .limit(limit)
                .lean(),

            Order.countDocuments(filter)
        ]);

        const data = orders.map(order => ({
            id: order._id,
            client: order.client,
            status: order.status,
            total: order.total,
            itemCount: (order.items || []).reduce(
                (sum, item) => sum + item.quantity,
                0
            ),
            createdAt: order.createdAt
        }));

        return createPaginationResponse({
            data,
            total,
            page,
            pageSize
        });
    }

    // Obtener detalle de un pedido del comercio
    async getCommerceOrderById(userId, orderId) {
        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            const error = new Error("ID de pedido inválido");
            error.statusCode = 404;
            throw error;
        }

        const commerce = await Commerce.findOne({
            user: userId
        });

        if (!commerce) {
            const error = new Error("Comercio no encontrado");
            error.statusCode = 404;
            throw error;
        }

        const order = await Order.findOne({
            _id: orderId,
            commerce: commerce._id
        })
            .populate({
                path: "commerce",
                select: "name logo"
            })

            .populate({
                path: "client",
                select: "firstName lastName phone profileImage"
            })
            .populate({
                path: "items.product",
                select: "name image"
            })
            .populate({
                path: "delivery",
                select: "firstName lastName phone"
            })
            .lean();

        if (!order) {
            const error = new Error("Pedido no encontrado");
            error.statusCode = 404;
            throw error;
        }

        return {
            id: order._id,
            client: order.client,
            commerce: order.commerce,
            delivery: order.delivery,
            status: order.status,
            items: order.items,
            subtotal: order.subtotal,
            itbisPercentage: order.itbisPercentage,
            itbisAmount: order.itbisAmount,
            total: order.total,
            canAssignDelivery: order.status === ORDER_STATUS.PENDING,
            createdAt: order.createdAt,
            assignedAt: order.assignedAt,
            completedAt: order.completedAt
        };
    }

    // Asignar delivery automáticamente
    async assignDelivery(userId, orderId) {
        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            const error = new Error("ID de pedido inválido");
            error.statusCode = 404;
            throw error;
        }

        const commerce = await Commerce.findOne({
            user: userId
        });

        if (!commerce) {
            const error = new Error("Comercio no encontrado");
            error.statusCode = 404;
            throw error;
        }

        const order = await Order.findOne({
            _id: orderId,
            commerce: commerce._id
        });

        if (!order) {
            const error = new Error("Pedido no encontrado");
            error.statusCode = 404;
            throw error;
        }

        if (order.status !== ORDER_STATUS.PENDING) {
            const error = new Error(
                "Solo se pueden asignar pedidos en estado Pending"
            );
            error.statusCode = 400;
            throw error;
        }

        const reserveDelivery = () => User.findOneAndUpdate(
            {
                role: ROLES.DELIVERY,
                isActive: true,
                isAvailable: true
            },
            { $set: { isAvailable: false } },
            { sort: { createdAt: 1 }, new: true }
        );

        const releaseDelivery = (deliveryId) => User.updateOne(
            { _id: deliveryId, role: ROLES.DELIVERY },
            { $set: { isAvailable: true } }
        );

        for (let attempt = 0; attempt < 5; attempt++) {
            const delivery = await reserveDelivery();

            if (!delivery) {
                const error = new Error(
                    "No hay delivery disponible en este momento, intente más tarde"
                );
                error.statusCode = 409;
                throw error;
            }

            let updatedOrder;

            try {
                updatedOrder = await Order.findOneAndUpdate(
                    {
                        _id: orderId,
                        commerce: commerce._id,
                        status: ORDER_STATUS.PENDING
                    },
                    {
                        $set: {
                            delivery: delivery._id,
                            status: ORDER_STATUS.IN_PROGRESS,
                            assignedAt: new Date()
                        }
                    },
                    { new: true, runValidators: true }
                );
            } catch (error) {
                await releaseDelivery(delivery._id);

                if (error.code === 11000) {
                    continue;
                }

                throw error;
            }

            if (!updatedOrder) {
                await releaseDelivery(delivery._id);

                const error = new Error(
                    "Solo se pueden asignar pedidos en estado Pending"
                );
                error.statusCode = 400;
                throw error;
            }

            return updatedOrder;
        }

        const error = new Error(
            "No hay delivery disponible en este momento, intente más tarde"
        );
        error.statusCode = 409;
        throw error;
    }

    // Obtener pedidos del delivery autenticado
    async getDeliveryOrders(deliveryId, query = {}) {
        const { page, pageSize, skip, limit } =
            getPaginationOptions(query);

        const filter = {
            delivery: deliveryId
        };

        // Validar y filtrar por estado
        this.validateOrderStatus(query.status);

        if (query.status) {
            filter.status = query.status;
        }

        // Opciones de ordenamiento
        const sortOptions = getSortOptions(query, [
            "createdAt",
            "total",
            "status",
            "assignedAt"
        ]);

        const sort = {
            createdAt: -1,
            ...sortOptions
        };

        const [orders, total] = await Promise.all([
            Order.find(filter)
                .select("client commerce status items total createdAt assignedAt completedAt")
                .populate({
                    path: "commerce",
                    select: "name logo"
                })
                .populate({
                    path: "client",
                    select: "firstName lastName phone"
                })
                .sort(sort)
                .skip(skip)
                .limit(limit)
                .lean(),

            Order.countDocuments(filter)
        ]);

        const data = orders.map(order => ({
            id: order._id,
            commerce: order.commerce,
            client: order.client,
            status: order.status,
            total: order.total,
            itemCount: (order.items || []).reduce(
                (sum, item) => sum + item.quantity,
                0
            ),
            createdAt: order.createdAt,
            assignedAt: order.assignedAt,
            completedAt: order.completedAt
        }));

        return createPaginationResponse({
            data,
            total,
            page,
            pageSize
        });
    }

    // Obtener detalle de un pedido asignado al delivery
    async getDeliveryOrderById(deliveryId, orderId) {
        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            const error = new Error("ID de pedido inválido");
            error.statusCode = 400;
            throw error;
        }

        const order = await Order.findOne({
            _id: orderId,
            delivery: deliveryId
        })
            .populate({
                path: "commerce",
                select: "name logo"
            })
            .populate({
                path: "client",
                select: "firstName lastName phone"
            })
            .lean();

        if (!order) {
            const error = new Error("Pedido no encontrado");
            error.statusCode = 404;
            throw error;
        }

        const response = {
            id: order._id,
            commerce: order.commerce,
            client: order.client,
            status: order.status,
            items: order.items,
            subtotal: order.subtotal,
            itbisPercentage: order.itbisPercentage,
            itbisAmount: order.itbisAmount,
            total: order.total,
            createdAt: order.createdAt,
            assignedAt: order.assignedAt,
            completedAt: order.completedAt
        };

        // Mostrar dirección solamente mientras está en proceso
        if (order.status === ORDER_STATUS.IN_PROGRESS) {
            response.deliveryAddress = order.deliveryAddress;
        }

        return response;
    }

    // Completar un pedido
    async completeOrder(deliveryId, orderId) {
        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            const error = new Error("ID de pedido inválido");
            error.statusCode = 400;
            throw error;
        }

        const completedOrder = await Order.findOneAndUpdate(
            {
                _id: orderId,
                delivery: deliveryId,
                status: ORDER_STATUS.IN_PROGRESS
            },
            {
                $set: {
                    status: ORDER_STATUS.COMPLETED,
                    completedAt: new Date()
                }
            },
            { new: true, runValidators: true }
        );

        if (!completedOrder) {
            const order = await Order.findOne({
                _id: orderId,
                delivery: deliveryId
            });

            if (!order) {
                const error = new Error("Pedido no encontrado");
                error.statusCode = 404;
                throw error;
            }

            // Reintento tras un fallo previo: liberar al delivery si quedó ocupado
            const hasActiveOrder = await Order.exists({
                delivery: deliveryId,
                status: ORDER_STATUS.IN_PROGRESS
            });

            if (!hasActiveOrder) {
                await User.updateOne(
                    { _id: deliveryId, role: ROLES.DELIVERY },
                    { $set: { isAvailable: true } }
                );
            }

            const error = new Error(
                "Solo se pueden completar pedidos en estado InProgress"
            );
            error.statusCode = 400;
            throw error;
        }

        await User.updateOne(
            { _id: deliveryId, role: ROLES.DELIVERY },
            { $set: { isAvailable: true } }
        );

        return completedOrder;
    }


}

export default new OrderService();
