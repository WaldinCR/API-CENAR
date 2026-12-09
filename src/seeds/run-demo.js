
import mongoose from "mongoose";
import connectDatabase from "../config/database.js";
import { runSeed } from "./initialSeed.js";
import { seedDemoData } from "./demoSeed.js";

try {
    await connectDatabase();
    await runSeed();
    await seedDemoData();
} catch (error) {
    console.error(
        "Error ejecutando el seed de demostracion:",
        error.message
    );

    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
