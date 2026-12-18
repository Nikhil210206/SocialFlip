const express = require("express");
const router = express.Router();

const { listAll, verifyListing, allOrders } = require("../controllers/adminController");
const { requireAuth, requireAdmin } = require("../middleware/auth");

router.use(requireAuth, requireAdmin);

router.get("/listings", listAll);
router.patch("/listings/:id/verify", verifyListing);
router.get("/orders", allOrders);

module.exports = router;
