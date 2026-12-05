import app from "./app.js";
import connectDatabase from "./config/database.js";
import { env } from "./config/environment.js";

const startServer = async () => {
    try {
        console.log("1. Iniciando ApiCenar...");
        console.log("2. Environment:", env.NODE_ENV);
        console.log("3. Puerto:", env.PORT);

        await connectDatabase();

        console.log("4. Conexión a MongoDB completada.");

        app.listen(env.PORT, () => {
            console.log("--------------------------------");
            console.log("       APICENAR API");
            console.log("--------------------------------");
            console.log(`Environment: ${env.NODE_ENV}`);
            console.log(`Port: ${env.PORT}`);
            console.log(`URL: http://localhost:${env.PORT}`);
            console.log("--------------------------------");
        });

    } catch (error) {
        console.error("Error iniciando servidor:", error);
        process.exit(1);
    }
};

startServer();