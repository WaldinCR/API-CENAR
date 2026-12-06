
import {
    Category,
    Commerce,
    Product
} from "../models/index.model.js";
import { deleteUnusedProductImage } from "./productImage.service.js";
import {
    getPaginationOptions,
    createPaginationResponse
} from "../utils/pagination.js";
import {
    getSortOptions,
    getSearchFilter
} from "../utils/apiFeatures.js";

class CategoryService {

    // Comercio del usuario autenticado (rol Commerce)
    async getOwnCommerce(userId) {
        const commerce = await Commerce.findOne({ user: userId }).select("_id");

        if (!commerce) {
            const error = new Error("Comercio no encontrado");
            error.statusCode = 404;
            throw error;
        }

        return commerce;
    }

    notFound() {
        const error = new Error("Categoría no encontrada");
        error.statusCode = 404;
        return error;
    }

    duplicateName(error) {
        if (error.code !== 11000) {
            return error;
        }

        const duplicate = new Error("Ya tiene una categoría con ese nombre");
        duplicate.statusCode = 409;
        return duplicate;
    }

    async getAll(userId, query = {}) {
        const commerce = await this.getOwnCommerce(userId);

        const { page, pageSize, skip, limit } = getPaginationOptions(query);

        const filter = {
            commerce: commerce._id,
            ...getSearchFilter(query.search, ["name", "description"])
        };

        const sortOptions = getSortOptions(query, ["name", "createdAt"]);

        const sort = Object.keys(sortOptions).length
            ? { ...sortOptions, _id: 1 }
            : { name: 1, _id: 1 };

        const [categories, total] = await Promise.all([
            Category.find(filter).sort(sort).skip(skip).limit(limit),
            Category.countDocuments(filter)
        ]);

        const counts = await Product.aggregate([
            { $match: { category: { $in: categories.map(category => category._id) } } },
            { $group: { _id: "$category", total: { $sum: 1 } } }
        ]);

        const totals = new Map(
            counts.map(item => [String(item._id), item.total])
        );

        return createPaginationResponse({
            data: categories.map(category => ({
                ...category.toJSON(),
                productCount: totals.get(String(category._id)) || 0
            })),
            total,
            page,
            pageSize
        });
    }

    async getById(userId, id) {
        const commerce = await this.getOwnCommerce(userId);

        const category = await Category.findOne({
            _id: id,
            commerce: commerce._id
        });

        if (!category) {
            throw this.notFound();
        }

        const productCount = await Product.countDocuments({
            commerce: commerce._id,
            category: category._id
        });

        return {
            ...category.toJSON(),
            productCount
        };
    }

    async create(userId, data) {
        const commerce = await this.getOwnCommerce(userId);

        try {
            return await Category.create({
                commerce: commerce._id,
                name: data.name,
                description: data.description
            });
        } catch (error) {
            throw this.duplicateName(error);
        }
    }

    async update(userId, id, data) {
        const commerce = await this.getOwnCommerce(userId);

        let category;

        try {
            category = await Category.findOneAndUpdate(
                { _id: id, commerce: commerce._id },
                { $set: { name: data.name, description: data.description } },
                { new: true, runValidators: true }
            );
        } catch (error) {
            throw this.duplicateName(error);
        }

        if (!category) {
            throw this.notFound();
        }

        return category;
    }

    // Borra la categoría y sus productos. Los pedidos conservan nombre, precio e imagen del producto.
    async delete(userId, id) {
        const commerce = await this.getOwnCommerce(userId);

        const category = await Category.findOne({
            _id: id,
            commerce: commerce._id
        });

        if (!category) {
            throw this.notFound();
        }

        const products = await Product.find({
            commerce: commerce._id,
            category: category._id
        }).select("image");

        await Product.deleteMany({
            commerce: commerce._id,
            category: category._id
        });

        await category.deleteOne();

        await Promise.all(
            products.map(product => deleteUnusedProductImage(product.image))
        );

        return { deletedProducts: products.length };
    }
}

export default new CategoryService();
