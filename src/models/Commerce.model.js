
import { Schema, model } from 'mongoose';
import { TIME_PATTERN } from './constants.model.js';
import { toJSONPlugin } from './plugins.model.js';

const commerceSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 120
    },
    description: {
        type: String,
        trim: true,
        maxlength: 500
    },
    logo: {
        type: String,
        required: true
    },
    openingTime: {
        type: String,
        required: true,
        match: TIME_PATTERN
    },
    closingTime: {
        type: String,
        required: true,
        match: TIME_PATTERN
    },
    commerceType: {
        type: Schema.Types.ObjectId,
        ref: 'CommerceType',
        required: true
    }
}, {
    timestamps: true
});

commerceSchema.index({ user: 1 }, { unique: true });
commerceSchema.index({ commerceType: 1, name: 1 });

toJSONPlugin(commerceSchema);

const Commerce = model('Commerce', commerceSchema);

export default Commerce;
