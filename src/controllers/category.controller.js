
import categoryService from "../services/Category.service.js";

class CategoryController {

    // GET /api/categories
    async getAll(req, res, next) {
        try {
            const categories = await categoryService.getAll(req.user.id);

            return res.status(200).json({
                success: true,
                data: categories
            });
        } catch (error) {
            next(error);
        }
    }

    // GET /api/categories/:id
    async getById(req, res, next) {
        try {
            const category = await categoryService.getById(
                req.user.id,
                req.params.id
            );

            return res.status(200).json({
                success: true,
                data: category
            });
        } catch (error) {
            next(error);
        }
    }

    // POST /api/categories
    async create(req, res, next) {
        try {
            const category = await categoryService.create(
                req.user.id,
                req.body
            );

            return res.status(201).json({
                success: true,
                message: "Categoría creada correctamente",
                data: category
            });
        } catch (error) {
            next(error);
        }
    }

    // PUT /api/categories/:id
    async update(req, res, next) {
        try {
            const category = await categoryService.update(
                req.user.id,
                req.params.id,
                req.body
            );

            return res.status(200).json({
                success: true,
                message: "Categoría actualizada correctamente",
                data: category
            });
        } catch (error) {
            next(error);
        }
    }

    // DELETE /api/categories/:id
    async delete(req, res, next) {
        try {
            const result = await categoryService.delete(
                req.user.id,
                req.params.id
            );

            return res.status(200).json({
                success: true,
                message: "Categoría eliminada correctamente",
                data: result
            });
        } catch (error) {
            next(error);
        }
    }
}

export default new CategoryController();
