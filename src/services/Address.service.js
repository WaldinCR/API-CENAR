
import mongoose from "mongoose";
import Address from "../models/Address.model.js";
import {
    getPaginationOptions,
    createPaginationResponse
} from "../utils/pagination.js";
import {
    getSortOptions,
    getSearchFilter
} from "../utils/apiFeatures.js";

class AddressService {

    async getAll(clientId, query = {}) {
        const { page, pageSize, skip, limit } = getPaginationOptions(query);

        const filter = {
            client: clientId,
            ...getSearchFilter(query.search, ["label", "street", "sector", "city", "reference"])
        };

        if (query.city) {
            filter.city = query.city;
        }

        const sortOptions = getSortOptions(query, ["label", "city", "createdAt"]);

        const sort = Object.keys(sortOptions).length
            ? { ...sortOptions, _id: -1 }
            : { createdAt: -1, _id: -1 };

        const [addresses, total] = await Promise.all([
            Address.find(filter).sort(sort).skip(skip).limit(limit),
            Address.countDocuments(filter)
        ]);

        return createPaginationResponse({
            data: addresses,
            total,
            page,
            pageSize
        });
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
