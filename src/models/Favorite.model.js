
import { Schema, model } from 'mongoose';
import { toJSONPlugin } from './plugins.model.js';

const favoriteSchema = new Schema({
    client: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    commerce: {
        type: Schema.Types.ObjectId,
        ref: 'Commerce',
        required: true
    }
}, {
    timestamps: true
});

favoriteSchema.index({ client: 1, commerce: 1 }, { unique: true });
favoriteSchema.index({ commerce: 1 });

toJSONPlugin(favoriteSchema);

const Favorite = model('Favorite', favoriteSchema);

export default Favorite;
