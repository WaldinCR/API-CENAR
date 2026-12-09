import addressService from "../services/Address.service.js";

class AddressController {

    async getAll(req, res, next) {
        try {
            const clientId = req.user.id;

            const result = await addressService.getAll(clientId, req.query);

            return res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    async getById(req, res, next) {
        try {
            const clientId = req.user.id;
            const { id } = req.params;

            const address = await addressService.getById(id, clientId);

            return res.status(200).json({
                success: true,
                data: address
            });
        } catch (error) {
            next(error);
        }
    }

    async create(req, res, next) {
        try {
            const clientId = req.user.id;

            const address = await addressService.create(
                clientId,
                req.body
            );

            return res.status(201).json({
                success: true,
                message: "Dirección creada correctamente",
                data: address
            });
        } catch (error) {
            next(error);
        }
    }

    async update(req, res, next) {
        try {
            const clientId = req.user.id;
            const { id } = req.params;

            const address = await addressService.update(
                id,
                clientId,
                req.body
            );

            return res.status(200).json({
                success: true,
                message: "Dirección actualizada correctamente",
                data: address
            });
        } catch (error) {
            next(error);
        }
    }

    async delete(req, res, next) {
        try {
            const clientId = req.user.id;
            const { id } = req.params;

            await addressService.delete(id, clientId);

            return res.status(204).send();
        } catch (error) {
            next(error);
        }
    }
}

export default new AddressController();
