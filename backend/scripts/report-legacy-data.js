require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");
const User = require("../models/User");
const Listing = require("../models/Listing");
const connectDB = require("../config/db");
const { legacyDemoEmails } = require("../config/runtime");

async function report() {
    if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is required.");
    await connectDB();
    const users = await User.distinct("_id", { email: { $in: legacyDemoEmails } });
    const orders = mongoose.connection.collection("orders");
    const [demoListings, listingsWithCredentials, legacyOrders, ordersWithCredentials] = await Promise.all([
        Listing.countDocuments({ seller: { $in: users } }),
        Listing.collection.countDocuments({ credentials: { $exists: true } }),
        orders.countDocuments(),
        orders.countDocuments({ credentials: { $exists: true } }),
    ]);
    console.log(JSON.stringify({
        demoUsers: users.length, demoListings, listingsWithCredentials, legacyOrders, ordersWithCredentials,
    }, null, 2));
}

report().catch((error) => {
    console.error("Could not inspect legacy data:", error.name === "Error" ? error.message : error.name);
    process.exitCode = 1;
}).finally(() => mongoose.disconnect());
