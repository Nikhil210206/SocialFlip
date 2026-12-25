const mongoose = require("mongoose");
const connectDB = require("./db");
const { validateStartup } = require("./runtime");
const User = require("../models/User");
const Listing = require("../models/Listing");
const RateLimit = require("../models/RateLimit");

// Check the settings, connect, and build the indexes before serving requests.
module.exports = async function prepare() {
    validateStartup();
    try {
        await connectDB();
        await Promise.all([User.init(), Listing.init(), RateLimit.init()]);
    } catch (error) {
        await mongoose.disconnect();
        throw error;
    }
};
