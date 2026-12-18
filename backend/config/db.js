const mongoose = require("mongoose");

const connectDB = async () => {
    if (!process.env.MONGODB_URI) {
        console.warn(
            "[db] MONGODB_URI not set — skipping MongoDB. " +
            "File-based endpoints (listings, checkout) still work."
        );
        return;
    }
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("MongoDB Connected");
    } catch (error) {
        // Non-fatal: keep the server up so file-based endpoints still serve.
        console.warn("[db] MongoDB connection failed:", error.message);
        console.warn("[db] Continuing without MongoDB.");
    }
};

module.exports = connectDB;