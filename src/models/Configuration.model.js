
import { Schema, model } from "mongoose";
import { CONFIGURATION_TYPES } from "./constants.model.js";
import { toJSONPlugin } from "./plugins.model.js";

const configurationSchema = new Schema(
    {
        key: {
            type: String,
            required: [true, "La clave es requerida"],
            trim: true,
            uppercase: true
        },
        value: {
            type: String,
            required: [true, "El valor es requerido"],
            trim: true
        },
        type: {
            type: String,
            enum: CONFIGURATION_TYPES,
            required: true
        },
        description: {
            type: String,
            trim: true
        }
    },
    {
        timestamps: true
    }
);

configurationSchema.index(
    { key: 1 },
    { unique: true }
);

toJSONPlugin(configurationSchema);

const Configuration = model(
    "Configuration",
    configurationSchema
);

export default Configuration;
