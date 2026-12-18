const { read, write } = require("../data/store");

const LISTINGS_FILE = "listings.json";

// GET /api/listings  -> all listings
const getListings = (req, res) => {
    const listings = read(LISTINGS_FILE);
    res.status(200).json(listings);
};

// GET /api/listings/:id  -> single listing
const getListingById = (req, res) => {
    const listings = read(LISTINGS_FILE);
    const id = Number(req.params.id);
    const listing = listings.find((l) => Number(l.id) === id);
    if (!listing) {
        return res.status(404).json({ message: "Listing not found" });
    }
    res.status(200).json(listing);
};

// POST /api/listings/:id/watch  -> increment watch count
const watchListing = (req, res) => {
    const listings = read(LISTINGS_FILE);
    const id = Number(req.params.id);
    const listing = listings.find((l) => Number(l.id) === id);
    if (!listing) {
        return res.status(404).json({ message: "Listing not found" });
    }
    listing.watchCount = (listing.watchCount || 0) + 1;
    write(LISTINGS_FILE, listings);
    res.status(200).json({ watchCount: listing.watchCount });
};

// POST /api/listings/:id/offers  -> add an offer, return the full offers list
const addOffer = (req, res) => {
    const { buyerName, offerAmount } = req.body || {};
    if (!buyerName || !offerAmount) {
        return res
            .status(400)
            .json({ message: "buyerName and offerAmount are required" });
    }
    const listings = read(LISTINGS_FILE);
    const id = Number(req.params.id);
    const listing = listings.find((l) => Number(l.id) === id);
    if (!listing) {
        return res.status(404).json({ message: "Listing not found" });
    }
    listing.offers = Array.isArray(listing.offers) ? listing.offers : [];
    listing.offers.push({
        buyerName,
        offerAmount: Number(offerAmount) || offerAmount,
        createdAt: new Date().toISOString(),
    });
    write(LISTINGS_FILE, listings);
    res.status(201).json(listing.offers);
};

module.exports = { getListings, getListingById, watchListing, addOffer };
