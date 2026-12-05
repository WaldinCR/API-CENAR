
import commerceCatalogService from "../services/commerce-catalog.service.js";

class CommerceCatalogController {

    // GET /api/commerce-types
    async getCommerceTypes(req, res, next) {
        try {
            const result = await commerceCatalogService.getCommerceTypes(req.query);

            return res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    // GET /api/commerce
    async getCommerces(req, res, next) {
        try {
            const result = await commerceCatalogService.getCommerces(
                req.user.id,
                req.query
            );

            return res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    // GET /api/commerce/:commerceId/catalog
    async getCatalog(req, res, next) {
        try {
            const catalog = await commerceCatalogService.getCatalog(
                req.params.commerceId
            );

            return res.status(200).json({
                success: true,
                data: catalog
            });
        } catch (error) {
            next(error);
        }
    }
}

export default new CommerceCatalogController();
