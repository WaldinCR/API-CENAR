
import configurationService from "../services/Configuration.service.js";

class ConfigurationController {

    // GET /api/configurations
    async getAll(req, res, next) {
        try {
            const configurations = await configurationService.getAll();

            return res.status(200).json({
                success: true,
                data: configurations
            });
        } catch (error) {
            next(error);
        }
    }

    // GET /api/configurations/:key
    async getByKey(req, res, next) {
        try {
            const { key } = req.params;

            const configuration = await configurationService.getByKey(key);

            return res.status(200).json({
                success: true,
                data: configuration
            });
        } catch (error) {
            next(error);
        }
    }

    // PUT /api/configurations/:key
    async update(req, res, next) {
        try {
            const { key } = req.params;
            const { value } = req.body;

            const configuration = await configurationService.update(
                key,
                value
            );

            return res.status(200).json({
                success: true,
                message: "Configuración actualizada correctamente",
                data: configuration
            });
        } catch (error) {
            next(error);
        }
    }
}

export default new ConfigurationController();
