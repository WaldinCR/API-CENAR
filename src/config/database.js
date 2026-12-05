
import mongoose from "mongoose";
import { env } from "./environment.js";

const connectDatabase = async () => {
    console.log("Intentando conectar a MongoDB...");
    console.log("URI configurada:", Boolean(env.MONGODB_URI));

    try {
        await mongoose.connect(env.MONGODB_URI, {
            serverSelectionTimeoutMS: 10000,
            family: 4
        });

        console.log(
            `MongoDB conectado correctamente (${env.NODE_ENV})`
        );

    } catch (error) {
    console.error("Nombre:", error.name);
    console.error("Mensaje:", error.message);

    if (error.reason?.servers) {
        for (const [address, server] of error.reason.servers) {
            console.log("\nServidor:", address);
            console.log("Tipo:", server.type);
            console.log("Error:", server.error?.message);
            console.log("Causa:", server.error?.cause?.message);
        }
    }

    process.exit(1);
}
};

export default connectDatabase;
