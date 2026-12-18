const Listing = require("../models/Listing");
const Order = require("../models/order");

// GET /api/admin/listings?status=  (admin) — all listings incl. credentials flag
const listAll = async (req, res) => {
    try {
        const query = {};
        if (req.query.status) query.status = req.query.status;
        const listings = await Listing.find(query)
            .populate("seller", "name email")
            .sort({ createdAt: -1 });
        // Admin sees everything, including whether credentials are set.
        res.status(200).json(
            listings.map((l) => {
                const obj = l.toObject();
                obj.id = obj._id;
                obj.hasCredentials = !!(l.credentials && l.credentials.accountPassword);
                // Do not ship raw passwords in the list view.
                delete obj.credentials;
                return obj;
            })
        );
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// PATCH /api/admin/listings/:id/verify  (admin)
// Body: { accountEmail, accountPassword, recoveryEmail, notes, verified }
// Stores the account credentials and marks the listing verified.
const verifyListing = async (req, res) => {
    try {
        const { accountEmail, accountPassword, recoveryEmail, notes } =
            req.body || {};
        if (!accountPassword) {
            return res.status(400).json({
                message: "accountPassword is required to verify a listing",
            });
        }
        const listing = await Listing.findById(req.params.id);
        if (!listing) {
            return res.status(404).json({ message: "Listing not found" });
        }
        if (listing.status === "sold") {
            return res.status(409).json({ message: "Listing already sold" });
        }
        listing.credentials = { accountEmail, accountPassword, recoveryEmail, notes };
        listing.verified = true;
        listing.status = "verified";
        await listing.save();
        res.status(200).json({
            message: "Listing verified and credentials stored",
            listing: listing.toPublicJSON(),
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET /api/admin/orders  (admin) — all orders
const allOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate("buyer", "name email")
            .sort({ createdAt: -1 });
        res.status(200).json(orders);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { listAll, verifyListing, allOrders };
