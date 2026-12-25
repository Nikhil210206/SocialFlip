const router = require("express").Router();
const { getMyOffers } = require("../controllers/listingController");
const { requireAuth } = require("../middleware/auth");

router.get("/", requireAuth, getMyOffers);

module.exports = router;
