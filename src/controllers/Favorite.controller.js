
import FavoriteService from "../services/Favorite.Service.js";

class FavoriteController {

    // GET /api/favorites
    async getAll(req, res, next) {
        try {
            const result = await FavoriteService.getAll(
                req.user.id,
                req.query
            );

            return res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    // POST /api/favorites
    async create(req, res, next) {
        try {
            const favorite = await FavoriteService.create(
                req.user.id,
                req.body.commerceId
            );

            return res.status(201).json({
                success: true,
                message: "Comercio agregado a favoritos correctamente",
                data: favorite
            });
        } catch (error) {
            next(error);
        }
    }

    // DELETE /api/favorites/:commerceId
    async delete(req, res, next) {
        try {
            await FavoriteService.delete(
                req.params.commerceId,
                req.user.id
            );

            return res.status(204).send();
        } catch (error) {
            next(error);
        }
    }
}

export default new FavoriteController();
