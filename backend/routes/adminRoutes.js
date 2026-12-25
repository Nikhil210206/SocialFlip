const router = require("express").Router();
const { listAll, verifyListing, withdraw } = require("../controllers/adminController");
const { requireAuth, requireAdmin } = require("../middleware/auth");

router.use(requireAuth, requireAdmin);
router.get("/listings", listAll);
router.patch("/listings/:id/verify", verifyListing);

router.patch("/listings/:id/withdraw", withdraw);

module.exports = router;
