require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");
const User = require("../models/User");
const connectDB = require("../config/db");
const { legacyDemoEmails } = require("../config/runtime");
const { readEmail, readText, validatePassword } = require("../utils/input");

async function createAdmin() {
    const email = readEmail(process.env.ADMIN_EMAIL);
    const name = readText(process.env.ADMIN_NAME, "Admin name", 100);
    const password = process.env.ADMIN_PASSWORD;
    validatePassword(password);
    if (legacyDemoEmails.includes(email)) throw new Error("Choose a new admin email address.");
    if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is required.");

    await connectDB();
    await User.init();
    const admin = new User({ name, email, role: "admin", emailVerifiedAt: new Date() });
    await admin.setPassword(password);
    await admin.save();
    console.log("Admin account created.");
}

createAdmin().catch((error) => {
    if (error.code === 11000) console.error("An account already exists with that email.");
    else if (/auth(entication)? failed/i.test(error.message)) console.error("Could not create admin: MongoDB refused the username or password in MONGODB_URI.");
    else if (/not (allowed|authorized)/i.test(error.message)) console.error("Could not create admin: this database user is not allowed to write to the database.");
    else console.error("Could not create admin:", error.name === "Error" ? error.message : error.name);
    process.exitCode = 1;
}).finally(() => mongoose.disconnect());
