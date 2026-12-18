const Listing = require("../models/Listing");
const Order = require("../models/order");
const { sendCredentialsEmail } = require("../utils/email");

// POST /api/checkout  (requireAuth)
// Body: { listingId, email? }  (card fields are accepted but NEVER stored)
// Buys a verified listing: creates an order, delivers credentials by email,
// marks the listing sold.
const checkout = async (req, res) => {
    try {
        const { listingId } = req.body || {};
        const email = (req.body && req.body.email) || req.user.email;
        if (!listingId) {
            return res.status(400).json({ message: "listingId is required" });
        }

        const listing = await Listing.findById(listingId);
        if (!listing) {
            return res.status(404).json({ message: "Listing not found" });
        }
        if (listing.status === "sold") {
            return res.status(409).json({ message: "This listing is already sold" });
        }
        if (listing.status !== "verified" || !listing.credentials) {
            return res.status(409).json({
                message: "This listing is not verified yet — credentials unavailable",
            });
        }

        const creds = {
            accountEmail: listing.credentials.accountEmail,
            accountPassword: listing.credentials.accountPassword,
            recoveryEmail: listing.credentials.recoveryEmail,
            notes: listing.credentials.notes,
        };

        const order = await Order.create({
            listing: listing._id,
            buyer: req.user._id,
            title: listing.title,
            platform: listing.platform,
            username: listing.username,
            price: listing.price,
            verified: listing.verified,
            monetized: listing.monetized,
            buyerEmail: email,
            credentials: creds,
            status: "delivered",
        });

        // Mark the listing sold.
        listing.status = "sold";
        listing.buyer = req.user._id;
        await listing.save();

        // Deliver credentials (real email if SMTP configured, else logged).
        const emailResult = await sendCredentialsEmail(email, listing, creds);

        res.status(201).json({
            success: true,
            message: emailResult.simulated
                ? `Purchase complete. Credentials for ${email} are shown in your Orders (email delivery is simulated — configure SMTP to send for real).`
                : `Purchase complete. Account credentials have been emailed to ${email}.`,
            orderId: order._id,
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { checkout };
