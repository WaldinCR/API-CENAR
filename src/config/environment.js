import dotenv from "dotenv";

const environment = process.env.NODE_ENV || "development";

const envFile = environment === "qa"
    ? ".env.qa"
    : ".env.development";

dotenv.config({ path: envFile });

export const env = {
    NODE_ENV: environment,
    PORT: process.env.PORT || 3000,
    MONGODB_URI: process.env.MONGODB_URI
};