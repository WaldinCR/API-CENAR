
import {
    Category,
    Product
} from "../models/index.model.js";
import categoryService from "./Category.service.js";
import {
    saveImage,
    deleteImage
} from "./fileStorageService.js";
import { deleteUnusedProductImage } from "./productImage.service.js";
import {
    getPaginationOptions,
    createPaginationResponse
} from "../utils/pagination.js";
import {
    getSortOptions,
    getSearchFilter
} from "../utils/apiFeatures.js";

const IMAGE_FOLDER = "products";

class ProductService {

    notFound() {
        const error = new Error("Producto no encontrado");
        error.statusCode = 404;
        return error;
    }

    async assertOwnCategory(commerceId, categoryId) {
        const exists = await Category.exists({
            _id: categoryId,
            commerce: commerceId
        });

        if (!exists) {
            const error = new Error("La categoría no existe o no pertenece a su comercio");
            error.statusCode = 400;
            throw error;
        }
    }

    async getAll(userId, query = {}) {
        const commerce = await categoryService.getOwnCommerce(userId);

        const { page, pageSize, skip, limit } =
            getPaginationOptions(query);

        const filter = {
            commerce: commerce._id,
            ...getSearchFilter(query.search, ["name"])
        };

        if (query.categoryId) {
            filter.category = query.categoryId;
        }

        const sortOptions = getSortOptions(query, ["name", "price", "createdAt"]);

        const sort = Object.keys(sortOptions).length
            ? { ...sortOptions, _id: 1 }
            : { name: 1, _id: 1 };

        const [products, total] = await Promise.all([
            Product.find(filter)
                .populate({ path: "category", select: "name" })
                .sort(sort)
                .skip(skip)
                .limit(limit),
            Product.countDocuments(filter)
        ]);

        return createPaginationResponse({
            data: products,
            total,
            page,
            pageSize
        });
    }

    async getById(userId, id) {
        const commerce = await categoryService.getOwnCommerce(userId);

        const product = await Product.findOne({
            _id: id,
            commerce: commerce._id
        }).populate({ path: "category", select: "name" });

        if (!product) {
            throw this.notFound();
        }

        return product;
    }

    async create(userId, data, file) {
        const commerce = await categoryService.getOwnCommerce(userId);

        await this.assertOwnCategory(commerce._id, data.categoryId);

        const image = await saveImage(file, IMAGE_FOLDER);

        try {
            return await Product.create({
                commerce: commerce._id,
                category: data.categoryId,
                name: data.name,
                description: data.description,
                price: data.price,
                image
            });
        } catch (error) {
            await deleteImage(image);
            throw error;
        }
    }

    // La imagen nueva se guarda antes; si algo falla se borra y el producto conserva la anterior
    async update(userId, id, data, file) {
        const commerce = await categoryService.getOwnCommerce(userId);

        const product = await Product.findOne({
            _id: id,
            commerce: commerce._id
        });

        if (!product) {
            throw this.notFound();
        }

        await this.assertOwnCategory(commerce._id, data.categoryId);

        const previousImage = product.image;
        const newImage = file ? await saveImage(file, IMAGE_FOLDER) : null;

        product.category = data.categoryId;
        product.name = data.name;
        product.description = data.description;
        product.price = data.price;

        if (newImage) {
            product.image = newImage;
        }

        try {
            await product.save();
        } catch (error) {
            await deleteImage(newImage);
            throw error;
        }

        if (newImage) {
            await deleteUnusedProductImage(previousImage);
        }

        return product;
    }

    // Los pedidos conservan nombre, precio e imagen, por eso la imagen solo se borra si ningún pedido la usa
    async delete(userId, id) {
        const commerce = await categoryService.getOwnCommerce(userId);

        const product = await Product.findOneAndDelete({
            _id: id,
            commerce: commerce._id
        });

        if (!product) {
            throw this.notFound();
        }

        await deleteUnusedProductImage(product.image);
    }
}

export default new ProductService();
