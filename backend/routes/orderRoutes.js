const express = require("express");

const router = express.Router();

const { getMyOrders, getOrderById } = require("../controllers/orderController");
const { requireAuth } = require("../middleware/auth");

router.get("/mine", requireAuth, getMyOrders);
router.get("/:id", requireAuth, getOrderById);

module.exports = router;
