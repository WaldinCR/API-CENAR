
import Configuration from "../models/Configuration.model.js";

class ConfigurationService {

    // Obtener todas las configuraciones
    async getAll() {
        return await Configuration.find().sort({ key: 1 });
    }

    // Obtener una configuración por su clave
    async getByKey(key) {
        const configuration = await Configuration.findOne({
            key: key.toUpperCase()
        });

        if (!configuration) {
            const error = new Error("Configuración no encontrada");
            error.statusCode = 404;
            throw error;
        }

        return configuration;
    }

    // Actualizar una configuración
    async update(key, value) {
        const normalizedKey = key.toUpperCase();

        if (value === undefined || value === null || String(value).trim() === "") {
            const error = new Error("El valor de la configuración es requerido");
            error.statusCode = 400;
            throw error;
        }

        // Validación específica para ITBIS
        if (normalizedKey === "ITBIS") {
            const percentage = Number(value);

            if (!Number.isFinite(percentage) || percentage < 0 || percentage > 100) {
                const error = new Error(
                    "El ITBIS debe ser un número entre 0 y 100"
                );
                error.statusCode = 400;
                throw error;
            }
        }

        const configuration = await Configuration.findOneAndUpdate(
            { key: normalizedKey },
            { value: String(value).trim() },
            {
                new: true,
                runValidators: true
            }
        );

        if (!configuration) {
            const error = new Error("Configuración no encontrada");
            error.statusCode = 404;
            throw error;
        }

        return configuration;
    }

    // Obtener el porcentaje de ITBIS para calcular pedidos
    async getItbisPercentage() {
        const configuration = await this.getByKey("ITBIS");
        const percentage = Number(configuration.value);

        if (!Number.isFinite(percentage) || percentage < 0 || percentage > 100) {
            const error = new Error("El valor de ITBIS almacenado no es válido");
            error.statusCode = 500;
            throw error;
        }

        return percentage;
    }
}

export default new ConfigurationService();
