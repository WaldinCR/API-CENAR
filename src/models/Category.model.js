
import { Schema, model } from 'mongoose';
import { toJSONPlugin } from './plugins.model.js';

const categorySchema = new Schema({
    commerce: {
        type: Schema.Types.ObjectId,
        ref: 'Commerce',
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 80
    },
    description: {
        type: String,
        required: true,
        trim: true,
        maxlength: 250
    }
}, {
    timestamps: true
});

categorySchema.index(
    { commerce: 1, name: 1 },
    { unique: true, collation: { locale: 'es', strength: 2 } }
);

toJSONPlugin(categorySchema);

const Category = model('Category', categorySchema);

export default Category;
