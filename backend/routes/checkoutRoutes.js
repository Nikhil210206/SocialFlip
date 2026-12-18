const express = require("express");
const router = express.Router();

const { checkout } = require("../controllers/checkoutController");
const { requireAuth } = require("../middleware/auth");

router.post("/", requireAuth, checkout);

module.exports = router;
