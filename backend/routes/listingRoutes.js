const router = require("express").Router();
const { getListings, getMyListings, getListingById, createListing, addOffer, withdraw } = require("../controllers/listingController");
const { requireAuth } = require("../middleware/auth");

router.get("/", (req, res, next) => {
    if (req.query.mine === "1") return requireAuth(req, res, next);
    return getListings(req, res);
}, getMyListings);
router.get("/:id", getListingById);
router.post("/", requireAuth, createListing);
router.post("/:id/offers", requireAuth, addOffer);

router.patch("/:id/withdraw", requireAuth, withdraw);

module.exports = router;
