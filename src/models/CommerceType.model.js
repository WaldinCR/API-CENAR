
import { Schema, model } from 'mongoose';
import { toJSONPlugin } from './plugins.model.js';

const commerceTypeSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 80
    },
    description: {
        type: String,
        trim: true,
        maxlength: 250
    },
    icon: {
        type: String,
        required: true
    }
}, {
    timestamps: true
});

commerceTypeSchema.index(
    { name: 1 },
    { unique: true, collation: { locale: 'es', strength: 2 } }
);

toJSONPlugin(commerceTypeSchema);

const CommerceType = model('CommerceType', commerceTypeSchema);

export default CommerceType;
