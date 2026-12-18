const Listing = require("../models/Listing");

// GET /api/listings?status=&mine=
// Public: by default returns verified + pending listings that are not sold.
// ?mine=1 (with auth) returns the caller's own listings (any status).
const getListings = async (req, res) => {
    try {
        const query = {};
        if (req.query.mine === "1" && req.user) {
            query.seller = req.user._id;
        } else if (req.query.status) {
            query.status = req.query.status;
        } else {
            // Marketplace: show everything that isn't sold.
            query.status = { $ne: "sold" };
        }
        const listings = await Listing.find(query).sort({ createdAt: -1 });
        res.status(200).json(listings.map((l) => l.toPublicJSON()));
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET /api/listings/:id  (public — never returns credentials)
const getListingById = async (req, res) => {
    try {
        const listing = await Listing.findById(req.params.id);
        if (!listing) {
            return res.status(404).json({ message: "Listing not found" });
        }
        res.status(200).json(listing.toPublicJSON());
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// POST /api/listings  (requireAuth) — a seller creates a listing (status pending)
const createListing = async (req, res) => {
    try {
        const b = req.body || {};
        if (!b.title || !b.platform || !b.price) {
            return res
                .status(400)
                .json({ message: "title, platform and price are required" });
        }
        const listing = await Listing.create({
            platform: b.platform,
            title: b.title,
            username: b.username || "",
            followers: b.followers,
            followersCount: b.followersCount,
            engagement: b.engagement,
            category: b.category,
            country: b.country,
            price: Number(b.price),
            monetized: !!b.monetized,
            description: b.description,
            growthData: Array.isArray(b.growthData) ? b.growthData : [],
            watchCount: 0,
            offers: [],
            status: "pending",
            verified: false,
            seller: req.user._id,
        });
        res.status(201).json(listing.toPublicJSON());
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// POST /api/listings/:id/watch  -> increment watch count
const watchListing = async (req, res) => {
    try {
        const listing = await Listing.findByIdAndUpdate(
            req.params.id,
            { $inc: { watchCount: 1 } },
            { new: true }
        );
        if (!listing) {
            return res.status(404).json({ message: "Listing not found" });
        }
        res.status(200).json({ watchCount: listing.watchCount });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// POST /api/listings/:id/offers  (optionalAuth) -> add an offer
const addOffer = async (req, res) => {
    try {
        const { buyerName, offerAmount } = req.body || {};
        if (!buyerName || !offerAmount) {
            return res
                .status(400)
                .json({ message: "buyerName and offerAmount are required" });
        }
        const listing = await Listing.findById(req.params.id);
        if (!listing) {
            return res.status(404).json({ message: "Listing not found" });
        }
        listing.offers.push({
            buyer: req.user ? req.user._id : undefined,
            buyerName,
            offerAmount: Number(offerAmount) || 0,
        });
        await listing.save();
        res.status(201).json(listing.offers);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = {
    getListings,
    getListingById,
    createListing,
    watchListing,
    addOffer,
};
