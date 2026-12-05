import mongoose from "mongoose";
import {
    User,
    CommerceType,
    Commerce,
    Category,
    Product,
    Favorite,
    ROLES
} from "../models/index.model.js";
import configurationService from "./Configuration.service.js";
import {
    getPaginationOptions,
    createPaginationResponse
} from "../utils/pagination.js";
import {
    getSortOptions,
    getSearchFilter
} from "../utils/apiFeatures.js";

class CommerceCatalogService {

    // Ids de los usuarios Commerce activos (un comercio está activo si su usuario lo está)
    async getActiveCommerceUserIds() {
        return User.distinct("_id", {
            role: ROLES.COMMERCE,
            isActive: true
        });
    }

    async getCommerceTypes(query = {}) {
        const { page, pageSize, skip, limit } =
            getPaginationOptions(query);

        const filter = getSearchFilter(query.search, ["name"]);

        const sort = {
            name: 1,
            ...getSortOptions(query, ["name", "createdAt"])
        };

        const [types, total] = await Promise.all([
            CommerceType.find(filter)
                .select("name description icon")
                .sort(sort)
                .skip(skip)
                .limit(limit),
            CommerceType.countDocuments(filter)
        ]);

        return createPaginationResponse({
            data: types,
            total,
            page,
            pageSize
        });
    }

    async getCommerces(clientId, query = {}) {
        const { page, pageSize, skip, limit } =
            getPaginationOptions(query);

        const filter = {
            user: { $in: await this.getActiveCommerceUserIds() },
            ...getSearchFilter(query.search, ["name"])
        };

        if (query.commerceTypeId) {
            filter.commerceType = query.commerceTypeId;
        }

        const sort = {
            name: 1,
            ...getSortOptions(query, ["name", "createdAt"])
        };

        const [commerces, total] = await Promise.all([
            Commerce.find(filter)
                .select("name description logo openingTime closingTime commerceType")
                .sort(sort)
                .skip(skip)
                .limit(limit),
            Commerce.countDocuments(filter)
        ]);

        const favoriteIds = new Set(
            (await Favorite.distinct("commerce", {
                client: clientId,
                commerce: { $in: commerces.map(commerce => commerce._id) }
            })).map(String)
        );

        const data = commerces.map(commerce => ({
            ...commerce.toJSON(),
            isFavorite: favoriteIds.has(String(commerce._id))
        }));

        return createPaginationResponse({
            data,
            total,
            page,
            pageSize
        });
    }

    async getCatalog(commerceId) {
        const notFound = () => {
            const error = new Error("Comercio no encontrado");
            error.statusCode = 404;
            return error;
        };

        if (!mongoose.Types.ObjectId.isValid(commerceId)) {
            throw notFound();
        }

        const commerce = await Commerce.findById(commerceId)
            .select("user name description logo openingTime closingTime commerceType");

        const commerceUserActive = commerce && await User.exists({
            _id: commerce.user,
            role: ROLES.COMMERCE,
            isActive: true
        });

        if (!commerceUserActive) {
            throw notFound();
        }

        const [categories, products, itbisPercentage] = await Promise.all([
            Category.find({ commerce: commerce._id })
                .select("name description")
                .sort({ name: 1 }),
            Product.find({ commerce: commerce._id, isActive: true })
                .select("category name description price image")
                .sort({ name: 1 }),
            configurationService.getItbisPercentage()
        ]);

        const categoriesWithProducts = categories
            .map(category => ({
                ...category.toJSON(),
                products: products
                    .filter(product => String(product.category) === String(category._id))
                    .map(product => product.toJSON())
            }))
            .filter(category => category.products.length > 0);

        const { user, ...commerceData } = commerce.toJSON();

        return {
            commerce: commerceData,
            itbisPercentage,
            categories: categoriesWithProducts
        };
    }
}

export default new CommerceCatalogService();
