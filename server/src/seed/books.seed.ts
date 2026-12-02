import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import { connectDb } from "../config/mongoDb";
import { seedSampleBooks } from "../services/book.service";

async function runSeedBooks(): Promise<void> {
    try {
        await connectDb();
        console.log("Connected to database.");

        const result = await seedSampleBooks();
        console.log(
            `Books seeded: ${result.insertedBooks} inserted, ${result.insertedCopies} copies created, ${result.skippedBooks} skipped.`
        );

        await mongoose.disconnect();
        process.exit(0);
    } catch (error) {
        console.error("Book seeding failed:", error);
        await mongoose.disconnect();
        process.exit(1);
    }
}

runSeedBooks();
