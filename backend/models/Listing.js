const mongoose = require("mongoose");

const offerSchema = new mongoose.Schema(
    {
        buyer: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        buyerName: String,
        offerAmount: Number,
        status: { type: String, enum: ["pending", "accepted", "declined"], default: "pending" },
        createdAt: { type: Date, default: Date.now },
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
        monthlyViews: Number,
        audienceAgeRange: String,
        price: { type: Number, required: true },
        verified: { type: Boolean, default: false },
        monetized: { type: Boolean, default: false },
        description: String,
        status: {
            type: String,
            enum: ["pending", "verified", "sold", "withdrawn"],
            default: "pending",
        },
        seller: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        reviewedAt: Date,
        reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        offers: { type: [offerSchema], select: false },
    },
    { timestamps: true }
);

listingSchema.index({ seller: 1, createdAt: -1, _id: -1 });
listingSchema.index({ "offers.buyer": 1, createdAt: -1, _id: -1 });
listingSchema.index({ status: 1, createdAt: -1, _id: -1 });

listingSchema.methods.toPublicJSON = function () {
    return {
        id: this.id,
        platform: this.platform,
        title: this.title,
        username: this.username,
        followers: this.followers,
        followersCount: this.followersCount,
        engagement: this.engagement,
        category: this.category,
        country: this.country,
        monthlyViews: this.monthlyViews,
        audienceAgeRange: this.audienceAgeRange,
        price: this.price,
        verified: this.status === "verified" && !!this.reviewedAt,
        monetized: this.monetized,
        description: this.description,
        status: this.status === "verified" && !this.reviewedAt ? "pending" : this.status,
        createdAt: this.createdAt,
    };
};

module.exports = mongoose.model("Listing", listingSchema);
