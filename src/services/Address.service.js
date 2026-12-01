
import mongoose from "mongoose";
import Address from "../models/Address.model.js";

class AddressService {

    async getAll(clientId) {
        return await Address.find({ client: clientId })
            .sort({ createdAt: -1 });
    }

    async getById(id, clientId) {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            const error = new Error("ID de dirección inválido");
            error.statusCode = 400;
            throw error;
        }

        const address = await Address.findOne({
            _id: id,
            client: clientId
        });

        if (!address) {
            const error = new Error("Dirección no encontrada");
            error.statusCode = 404;
            throw error;
        }

        return address;
    }

    async create(clientId, addressData) {
        return await Address.create({
            label: addressData.label,
            street: addressData.street,
            sector: addressData.sector,
            city: addressData.city,
            reference: addressData.reference,
            client: clientId
        });
    }

    async update(id, clientId, addressData) {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            const error = new Error("ID de dirección inválido");
            error.statusCode = 400;
            throw error;
        }

        const allowedData = {
            label: addressData.label,
            street: addressData.street,
            sector: addressData.sector,
            city: addressData.city,
            reference: addressData.reference
        };

        const address = await Address.findOneAndUpdate(
            {
                _id: id,
                client: clientId
            },
            {
                $set: allowedData
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!address) {
            const error = new Error("Dirección no encontrada");
            error.statusCode = 404;
            throw error;
        }

        return address;
    }

    async delete(id, clientId) {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            const error = new Error("ID de dirección inválido");
            error.statusCode = 400;
            throw error;
        }

        const address = await Address.findOneAndDelete({
            _id: id,
            client: clientId
        });

        if (!address) {
            const error = new Error("Dirección no encontrada");
            error.statusCode = 404;
            throw error;
        }

        return true;
    }
}

export default new AddressService();
