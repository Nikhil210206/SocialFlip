const express = require("express");

const router = express.Router();

const {
    getListings,
    getListingById,
    watchListing,
    addOffer,
} = require("../controllers/listingController");

router.get("/", getListings);
router.get("/:id", getListingById);
router.post("/:id/watch", watchListing);
router.post("/:id/offers", addOffer);

module.exports = router;
