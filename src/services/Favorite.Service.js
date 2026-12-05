
import mongoose from "mongoose";

import { Favorite, Commerce, User, ROLES} from "../models/index.model.js";
import {
    getPaginationOptions,
    createPaginationResponse
} from "../utils/pagination.js";

class FavoriteService {

    
        async getAll(clientId, query = {}) {
            const { page, pageSize, skip, limit } =
                getPaginationOptions(query);

            const [favorites, total] = await Promise.all([
                Favorite.find({ client: clientId })
                    .populate({
                        path: "commerce",
                        select: "name description logo openingTime closingTime commerceType user",
                        populate: {
                            path: "user",
                            select: "role isActive"
                        }
                    })
                    .sort({ createdAt: -1 }),

                Favorite.countDocuments({ client: clientId })
            ]);

            // Excluir comercios cuya cuenta esté inactiva.
            const activeFavorites = favorites.filter(favorite => {
                const commerce = favorite.commerce;

                return commerce &&
                    commerce.user &&
                    commerce.user.isActive === true &&
                    commerce.user.role === ROLES.COMMERCE;
            });

            const paginatedFavorites = activeFavorites.slice(
                skip,
                skip + limit
            );

            return createPaginationResponse({
                data: paginatedFavorites,
                total: activeFavorites.length,
                page,
                pageSize
            });
        }


    async create(clientId, commerceId) {
        if (!mongoose.Types.ObjectId.isValid(commerceId)) {
            const error = new Error("ID de comercio inválido");
            error.statusCode = 400;
            throw error;
        }

        const commerce = await Commerce.findById(commerceId);

        if (!commerce) {
            const error = new Error("Comercio no encontrado");
            error.statusCode = 404;
            throw error;
        }

        const commerceUser = await User.findOne({
            _id: commerce.user,
            role: ROLES.COMMERCE,
            isActive: true
        });

        if (!commerceUser) {
            const error = new Error("El comercio no está activo");
            error.statusCode = 400;
            throw error;
        }

        const existingFavorite = await Favorite.findOne({
            client: clientId,
            commerce: commerceId
        });

        if (existingFavorite) {
            const error = new Error("Este comercio ya está en favoritos");
            error.statusCode = 409;
            throw error;
        }

        try {
            return await Favorite.create({
                client: clientId,
                commerce: commerceId
            });
        } catch (error) {
            if (error.code === 11000) {
                const duplicateError = new Error(
                    "Este comercio ya está en favoritos"
                );

                duplicateError.statusCode = 409;
                throw duplicateError;
            }

            throw error;
        }
    }

    async delete(commerceId, clientId) {
        if (!mongoose.Types.ObjectId.isValid(commerceId)) {
            const error = new Error("ID de comercio inválido");
            error.statusCode = 400;
            throw error;
        }

        const favorite = await Favorite.findOneAndDelete({
            commerce: commerceId,
            client: clientId
        });

        if (!favorite) {
            const error = new Error("Favorito no encontrado");
            error.statusCode = 404;
            throw error;
        }

        return true;
    }
}

export default new FavoriteService();
