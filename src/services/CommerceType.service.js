
import {
    CommerceType,
    Commerce,
    Category,
    Product,
    Order,
    Favorite,
    User,
    ROLES,
    ORDER_STATUS
} from "../models/index.model.js";
import {
    saveImage,
    deleteImage
} from "./fileStorageService.js";
import {
    getPaginationOptions,
    createPaginationResponse
} from "../utils/pagination.js";
import {
    getSortOptions,
    getSearchFilter
} from "../utils/apiFeatures.js";

const ICON_FOLDER = "commerce-types";

class CommerceTypeService {

    notFound() {
        const error = new Error("Tipo de comercio no encontrado");
        error.statusCode = 404;
        return error;
    }

    duplicateName(error) {
        if (error.code !== 11000) {
            return error;
        }

        const duplicate = new Error("Ya existe un tipo de comercio con ese nombre");
        duplicate.statusCode = 409;
        return duplicate;
    }

    async countCommerces(typeIds) {
        const counts = await Commerce.aggregate([
            { $match: { commerceType: { $in: typeIds } } },
            { $group: { _id: "$commerceType", total: { $sum: 1 } } }
        ]);

        return new Map(
            counts.map(item => [String(item._id), item.total])
        );
    }

    async getAll(query = {}) {
        const { page, pageSize, skip, limit } =
            getPaginationOptions(query);

        const filter = getSearchFilter(query.search, ["name"]);

        const sortOptions = getSortOptions(query, ["name", "createdAt"]);

        const sort = Object.keys(sortOptions).length
            ? { ...sortOptions, _id: 1 }
            : { name: 1, _id: 1 };

        const [types, total] = await Promise.all([
            CommerceType.find(filter)
                .sort(sort)
                .skip(skip)
                .limit(limit),
            CommerceType.countDocuments(filter)
        ]);

        const totals = await this.countCommerces(types.map(type => type._id));

        const data = types.map(type => ({
            ...type.toJSON(),
            commerceCount: totals.get(String(type._id)) || 0
        }));

        return createPaginationResponse({
            data,
            total,
            page,
            pageSize
        });
    }

    async getById(id) {
        const type = await CommerceType.findById(id);

        if (!type) {
            throw this.notFound();
        }

        const totals = await this.countCommerces([type._id]);

        return {
            ...type.toJSON(),
            commerceCount: totals.get(String(type._id)) || 0
        };
    }

    async create(data, file) {
        const icon = await saveImage(file, ICON_FOLDER);

        try {
            return await CommerceType.create({
                name: data.name,
                description: data.description,
                icon
            });
        } catch (error) {
            await deleteImage(icon);
            throw this.duplicateName(error);
        }
    }

    async update(id, data, file) {
        const type = await CommerceType.findById(id);

        if (!type) {
            throw this.notFound();
        }

        const previousIcon = type.icon;
        const newIcon = file ? await saveImage(file, ICON_FOLDER) : null;

        type.name = data.name;

        if (data.description !== undefined) {
            type.description = data.description;
        }

        if (newIcon) {
            type.icon = newIcon;
        }

        try {
            await type.save();
        } catch (error) {
            await deleteImage(newIcon);
            throw this.duplicateName(error);
        }

        if (newIcon) {
            await deleteImage(previousIcon);
        }

        return type;
    }

    // Borrado físico en cascada (docs/modelos.md, punto 6). El tipo se borra al final:
    // si algo falla a mitad, responde 500 y repetir el DELETE termina el trabajo.
    async delete(id) {
        const type = await CommerceType.findById(id);

        if (!type) {
            throw this.notFound();
        }

        const commerces = await Commerce.find({ commerceType: type._id })
            .select("_id user logo");

        const commerceIds = commerces.map(commerce => commerce._id);
        const commerceUserIds = commerces.map(commerce => commerce.user);

        const products = await Product.find({ commerce: { $in: commerceIds } })
            .select("image");

        // Los deliveries con un pedido en curso de estos comercios quedan libres
        const busyDeliveries = await Order.distinct("delivery", {
            commerce: { $in: commerceIds },
            status: ORDER_STATUS.IN_PROGRESS,
            delivery: { $ne: null }
        });

        const [orders, favorites, deletedProducts, categories] = await Promise.all([
            Order.deleteMany({ commerce: { $in: commerceIds } }),
            Favorite.deleteMany({ commerce: { $in: commerceIds } }),
            Product.deleteMany({ commerce: { $in: commerceIds } }),
            Category.deleteMany({ commerce: { $in: commerceIds } })
        ]);

        await User.updateMany(
            { _id: { $in: busyDeliveries }, role: ROLES.DELIVERY },
            { $set: { isAvailable: true } }
        );

        await Commerce.deleteMany({ _id: { $in: commerceIds } });

        const users = await User.deleteMany({
            _id: { $in: commerceUserIds },
            role: ROLES.COMMERCE
        });

        await type.deleteOne();

        await Promise.all([
            deleteImage(type.icon),
            ...commerces.map(commerce => deleteImage(commerce.logo)),
            ...products.map(product => deleteImage(product.image))
        ]);

        return {
            commerces: commerceIds.length,
            commerceUsers: users.deletedCount,
            categories: categories.deletedCount,
            products: deletedProducts.deletedCount,
            orders: orders.deletedCount,
            favorites: favorites.deletedCount
        };
    }
}

export default new CommerceTypeService();
