const mongoose = require("mongoose");

const deliveredCredentialsSchema = new mongoose.Schema(
    {
        accountEmail: String,
        accountPassword: String,
        recoveryEmail: String,
        notes: String,
    },
    { _id: false }
);

const orderSchema = new mongoose.Schema(
    {
        listing: { type: mongoose.Schema.Types.ObjectId, ref: "Listing" },
        buyer: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

        // Snapshot of the listing at purchase time.
        title: { type: String, required: true },
        platform: { type: String, required: true },
        username: { type: String, required: true },
        price: { type: Number, required: true },
        verified: { type: Boolean, default: false },
        monetized: { type: Boolean, default: false },

        buyerEmail: { type: String },
        status: {
            type: String,
            enum: ["paid", "delivered"],
            default: "paid",
        },

        // Credentials delivered to the buyer. Returned only to the buyer/admin.
        credentials: deliveredCredentialsSchema,

        purchaseDate: { type: Date, default: Date.now },
    },
    { timestamps: true }
);

const Order = mongoose.model("Order", orderSchema);

module.exports = Order;
