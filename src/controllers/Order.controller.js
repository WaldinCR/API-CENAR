
import orderService from "../services/Order.service.js";

class OrderController {

    // Crear un pedido
    async create(req, res, next) {
        try {
            const order = await orderService.create(
                req.user.id,
                req.body
            );

            return res.status(201).json({
                success: true,
                message: "Pedido creado correctamente",
                data: {
                    id: order._id,
                    status: order.status,
                    commerceId: order.commerce,
                    clientId: order.client,
                    addressId: order.address,
                    subtotal: order.subtotal,
                    itbisPercentage: order.itbisPercentage,
                    itbisAmount: order.itbisAmount,
                    total: order.total,
                    createdAt: order.createdAt
                }
            });

        } catch (error) {
            next(error);
        }
    }
    async getMyOrders(req, res, next) {
    try {
        const orders = await orderService.getMyOrders(
            req.user.id,
            req.query
        );

        return res.status(200).json(orders);
    } catch (error) {
        next(error);
    }
}
    // Obtener detalle de un pedido
    async getMyOrderById(req, res, next) {
        try {
            const order = await orderService.getMyOrderById(
                req.user.id,
                req.params.id
            );

            return res.status(200).json({
                success: true,
                data: order
            });

        } catch (error) {
            next(error);
        }
    }


    // Obtener pedidos del comercio autenticado
    async getCommerceOrders(req, res, next) {
        try {
            const orders = await orderService.getCommerceOrders(
                req.user.id,
                req.query
            );

            return res.status(200).json(orders);

        } catch (error) {
            next(error);
        }
    }


    // Obtener detalle de un pedido del comercio
    async getCommerceOrderById(req, res, next) {
        try {
            const order = await orderService.getCommerceOrderById(
                req.user.id,
                req.params.id
            );

            return res.status(200).json({
                success: true,
                data: order
            });

        } catch (error) {
            next(error);
        }
    }

    // Asignar delivery a un pedido
    async assignDelivery(req, res, next) {
        try {
            const order = await orderService.assignDelivery(
                req.user.id,
                req.params.id
            );

            return res.status(200).json({
                success: true,
                message: "Delivery asignado correctamente",
                data: {
                    id: order._id,
                    status: order.status,
                    commerceId: order.commerce,
                    clientId: order.client,
                    deliveryId: order.delivery,
                    assignedAt: order.assignedAt
                }
            });

        } catch (error) {
            next(error);
        }
    }

    // Obtener pedidos del delivery autenticado
    async getDeliveryOrders(req, res, next) {
        try {
            const orders = await orderService.getDeliveryOrders(
                req.user.id,
                req.query
            );

            return res.status(200).json(orders);

        } catch (error) {
            next(error);
        }
    }

    // Obtener detalle de un pedido del delivery
    async getDeliveryOrderById(req, res, next) {
        try {
            const order = await orderService.getDeliveryOrderById(
                req.user.id,
                req.params.id
            );

            return res.status(200).json({
                success: true,
                data: order
            });

        } catch (error) {
            next(error);
        }
    }

    // Completar un pedido
    async completeOrder(req, res, next) {
        try {
            const order = await orderService.completeOrder(
                req.user.id,
                req.params.id
            );

            return res.status(200).json({
                success: true,
                message: "Pedido completado correctamente",
                data: {
                    id: order._id,
                    status: order.status,
                    completedAt: order.completedAt
                }
            });

        } catch (error) {
            next(error);
        }
    }



}

export default new OrderController();
