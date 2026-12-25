const mongoose = require("mongoose");

module.exports = async function connectDB() {
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000, maxPoolSize: 10 });
};
