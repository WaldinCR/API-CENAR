import mongoose from "mongoose";
import connectDatabase from "../config/database.js";
import { runSeed } from "./initialSeed.js";

try {
    await connectDatabase();
    await runSeed();
} catch (error) {
    console.error("Error ejecutando el seed:", error.message);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
