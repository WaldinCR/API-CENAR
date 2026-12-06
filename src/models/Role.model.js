import { Schema, model } from "mongoose";
import { ROLES } from "./constants.model.js";
import { toJSONPlugin } from "./plugins.model.js";

// Catálogo de roles creado por el seed; User.role guarda el nombre del rol
const roleSchema = new Schema(
    {
        name: {
            type: String,
            enum: Object.values(ROLES),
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

roleSchema.index(
    { name: 1 },
    { unique: true }
);

toJSONPlugin(roleSchema);

export default model("Role", roleSchema);
