const mongoose = require("mongoose");

const growthPointSchema = new mongoose.Schema(
    { month: String, value: Number },
    { _id: false }
);

const offerSchema = new mongoose.Schema(
    {
        buyer: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        buyerName: String,
        offerAmount: Number,
        createdAt: { type: Date, default: Date.now },
    },
    { _id: false }
);

// The actual social-account login details. Set by an admin on verification,
// delivered to the buyer on purchase. Secret: never returned by public routes.
const credentialsSchema = new mongoose.Schema(
    {
        accountEmail: String,
        accountPassword: String,
        recoveryEmail: String,
        notes: String,
    },
    { _id: false }
);

const listingSchema = new mongoose.Schema(
    {
        platform: { type: String, required: true },
        title: { type: String, required: true },
        username: { type: String, required: true },
        followers: String,
        followersCount: Number,
        engagement: String,
        category: String,
        country: String,
        price: { type: Number, required: true },
        verified: { type: Boolean, default: false },
        monetized: { type: Boolean, default: false },
        description: String,
        watchCount: { type: Number, default: 0 },
        growthData: [growthPointSchema],
        offers: [offerSchema],

        // Marketplace lifecycle.
        status: {
            type: String,
            enum: ["pending", "verified", "sold"],
            default: "pending",
        },
        seller: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        buyer: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

        credentials: credentialsSchema,
    },
    { timestamps: true }
);

// Public view: everything except the secret credentials.
listingSchema.methods.toPublicJSON = function () {
    const obj = this.toObject();
    delete obj.credentials;
    obj.id = obj._id;
    obj.hasCredentials = !!(this.credentials && this.credentials.accountPassword);
    return obj;
};

module.exports = mongoose.model("Listing", listingSchema);
