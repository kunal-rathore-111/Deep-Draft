const mongoose = require("mongoose");

async function connectDB() {
    try {
        console.log("DB connecting...");
        console.log("Mongo URI exists:", !!process.env.MONGOO_DB_URL);

        await mongoose.connect(process.env.MONGOO_DB_URL, {
            serverSelectionTimeoutMS: 10000
        });

        console.log("DB connected successfully");

    } catch (err) {
        console.error("MongoDB Error Name:", err.name);
        console.error("MongoDB Error Message:", err.message);
        throw err;
    }
}

module.exports = { connectDB };