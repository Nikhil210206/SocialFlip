const router = require("express").Router();
const { getListings, getMyListings, getListingById, createListing, addOffer, answerOffer, withdraw } = require("../controllers/listingController");
const { requireAuth, requireVerifiedEmail } = require("../middleware/auth");

router.get("/", (req, res, next) => {
    if (req.query.mine === "1") return requireAuth(req, res, next);
    return getListings(req, res);
}, getMyListings);
router.get("/:id", getListingById);
router.post("/", requireAuth, requireVerifiedEmail, createListing);
router.post("/:id/offers", requireAuth, requireVerifiedEmail, addOffer);
router.patch("/:id/offers/:buyerId", requireAuth, requireVerifiedEmail, answerOffer);
router.patch("/:id/withdraw", requireAuth, withdraw);

module.exports = router;
