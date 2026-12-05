
import commerceTypeService from "../services/CommerceType.service.js";

class CommerceTypeController {

    // GET /api/admin/commerce-types
    async getAll(req, res, next) {
        try {
            const result = await commerceTypeService.getAll(req.query);

            return res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    // GET /api/admin/commerce-types/:id
    async getById(req, res, next) {
        try {
            const type = await commerceTypeService.getById(req.params.id);

            return res.status(200).json({
                success: true,
                data: type
            });
        } catch (error) {
            next(error);
        }
    }

    // POST /api/admin/commerce-types
    async create(req, res, next) {
        try {
            const type = await commerceTypeService.create(req.body, req.file);

            return res.status(201).json({
                success: true,
                message: "Tipo de comercio creado correctamente",
                data: type
            });
        } catch (error) {
            next(error);
        }
    }

    // PUT /api/admin/commerce-types/:id
    async update(req, res, next) {
        try {
            const type = await commerceTypeService.update(
                req.params.id,
                req.body,
                req.file
            );

            return res.status(200).json({
                success: true,
                message: "Tipo de comercio actualizado correctamente",
                data: type
            });
        } catch (error) {
            next(error);
        }
    }

    // DELETE /api/admin/commerce-types/:id
    async delete(req, res, next) {
        try {
            const deleted = await commerceTypeService.delete(req.params.id);

            return res.status(200).json({
                success: true,
                message: "Tipo de comercio eliminado junto con sus comercios y datos asociados",
                data: { deleted }
            });
        } catch (error) {
            next(error);
        }
    }
}

export default new CommerceTypeController();
