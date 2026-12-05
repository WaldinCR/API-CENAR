
import productService from "../services/Product.service.js";

class ProductController {

    // GET /api/products
    async getAll(req, res, next) {
        try {
            const result = await productService.getAll(
                req.user.id,
                req.query
            );

            return res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    // GET /api/products/:id
    async getById(req, res, next) {
        try {
            const product = await productService.getById(
                req.user.id,
                req.params.id
            );

            return res.status(200).json({
                success: true,
                data: product
            });
        } catch (error) {
            next(error);
        }
    }

    // POST /api/products
    async create(req, res, next) {
        try {
            const product = await productService.create(
                req.user.id,
                req.body,
                req.file
            );

            return res.status(201).json({
                success: true,
                message: "Producto creado correctamente",
                data: product
            });
        } catch (error) {
            next(error);
        }
    }

    // PUT /api/products/:id
    async update(req, res, next) {
        try {
            const product = await productService.update(
                req.user.id,
                req.params.id,
                req.body,
                req.file
            );

            return res.status(200).json({
                success: true,
                message: "Producto actualizado correctamente",
                data: product
            });
        } catch (error) {
            next(error);
        }
    }

    // DELETE /api/products/:id
    async delete(req, res, next) {
        try {
            await productService.delete(req.user.id, req.params.id);

            return res.status(204).send();
        } catch (error) {
            next(error);
        }
    }
}

export default new ProductController();
