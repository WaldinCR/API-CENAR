
import { Order } from "../models/index.model.js";
import { deleteImage } from "./fileStorageService.js";

// No borra la imagen si algún pedido la sigue mostrando
export async function deleteUnusedProductImage(image) {
    if (!image || await Order.exists({ "items.image": image })) {
        return;
    }

    await deleteImage(image);
}
