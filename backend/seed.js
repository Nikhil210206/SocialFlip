// Seeds MongoDB with an admin user, a demo user, and the sample listings.
// Idempotent: existing users (by email) and listings (by title) are left as-is.
// Run: node seed.js
const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");

dotenv.config();

const User = require("./models/User");
const Listing = require("./models/Listing");

const sampleListings = JSON.parse(
    fs.readFileSync(path.join(__dirname, "data", "listings.json"), "utf-8")
);

async function upsertUser({ name, email, password, role }) {
    let user = await User.findOne({ email });
    if (user) {
        console.log(`  user exists: ${email} (${user.role})`);
        return user;
    }
    user = new User({ name, email, role });
    await user.setPassword(password);
    await user.save();
    console.log(`  created user: ${email} / ${password} (${role})`);
    return user;
}

async function run() {
    if (!process.env.MONGODB_URI) {
        console.error("MONGODB_URI is required to seed. Set it in backend/.env");
        process.exit(1);
    }
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected. Seeding...");

    const admin = await upsertUser({
        name: "Admin",
        email: "admin@socialflip.app",
        password: "admin123",
        role: "admin",
    });
    await upsertUser({
        name: "Demo User",
        email: "demo@socialflip.app",
        password: "demo123",
        role: "user",
    });

    let created = 0;
    for (let i = 0; i < sampleListings.length; i++) {
        const s = sampleListings[i];
        const exists = await Listing.findOne({ title: s.title });
        if (exists) continue;

        // First 8 are pre-verified with demo credentials (buyable now);
        // the last 2 stay pending to demonstrate the admin verify flow.
        const isVerified = i < 8;
        await Listing.create({
            platform: s.platform,
            title: s.title,
            username: s.username,
            followers: s.followers,
            engagement: s.engagement,
            category: s.category,
            country: s.country,
            price: s.price,
            monetized: !!s.monetized,
            description: s.description,
            watchCount: s.watchCount || 0,
            growthData: s.growthData || [],
            offers: [],
            seller: admin._id,
            verified: isVerified,
            status: isVerified ? "verified" : "pending",
            credentials: isVerified
                ? {
                      accountEmail: `${(s.username || "account").replace("@", "")}@mail.com`,
                      accountPassword: `Demo-Pass-${s.id || i + 1}`,
                      recoveryEmail: `recovery${s.id || i + 1}@mail.com`,
                      notes: "2FA is disabled. Change the password after login.",
                  }
                : undefined,
        });
        created++;
    }
    console.log(`Listings: ${created} created, ${sampleListings.length - created} already present.`);

    await mongoose.disconnect();
    console.log("Done.");
    process.exit(0);
}

run().catch((err) => {
    console.error("Seed failed:", err.message);
    process.exit(1);
});
