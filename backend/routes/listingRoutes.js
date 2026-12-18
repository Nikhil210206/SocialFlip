const express = require("express");
const router = express.Router();

const {
    getListings,
    getListingById,
    createListing,
    watchListing,
    addOffer,
} = require("../controllers/listingController");
const { requireAuth, optionalAuth } = require("../middleware/auth");

router.get("/", optionalAuth, getListings);
router.get("/:id", getListingById);
router.post("/", requireAuth, createListing);
router.post("/:id/watch", watchListing);
router.post("/:id/offers", optionalAuth, addOffer);

module.exports = router;
