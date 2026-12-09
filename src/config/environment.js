
import dotenv from "dotenv";

const environment = process.env.NODE_ENV || "development";

const envFiles = {
    development: ".env.development",
    qa: ".env.qa",
    production: ".env.production"
};

const envFile = envFiles[environment];

if (!envFile) {
    throw new Error(`Entorno no reconocido: ${environment}`);
}

dotenv.config({ path: envFile });

export const env = {
    NODE_ENV: environment,
    PORT: process.env.PORT || 3000,
    MONGODB_URI: process.env.MONGODB_URI,
    SEED_ADMIN_PASSWORD: process.env.SEED_ADMIN_PASSWORD,
    SEED_ADMIN_USERNAME: process.env.SEED_ADMIN_USERNAME,
    SEED_ADMIN_EMAIL: process.env.SEED_ADMIN_EMAIL,
    SEED_ADMIN_PHONE: process.env.SEED_ADMIN_PHONE
};
