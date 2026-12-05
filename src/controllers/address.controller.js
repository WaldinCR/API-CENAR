
import addressService from "../services/Address.service.js";

class AddressController {

    // GET /api/addresses
    async getAll(req, res, next) {
        try {
            // Temporalmente recibimos el ID mediante req.user
            const clientId = req.user.id;

            const addresses = await addressService.getAll(clientId);

            return res.status(200).json({
                success: true,
                data: addresses
            });
        } catch (error) {
            next(error);
        }
    }

    // GET /api/addresses/:id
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

    // POST /api/addresses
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

    // PUT /api/addresses/:id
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

    // DELETE /api/addresses/:id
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
