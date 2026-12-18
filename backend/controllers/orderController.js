const Order = require("../models/order");

// GET /api/orders/mine  (requireAuth) — the caller's own orders.
// Credentials are included because these belong to the buyer.
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ buyer: req.user._id }).sort({
            createdAt: -1,
        });
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/orders/:id  (requireAuth) — a single order, buyer or admin only.
const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }
        const isOwner =
            order.buyer && order.buyer.toString() === req.user._id.toString();
        if (!isOwner && req.user.role !== "admin") {
            return res.status(403).json({ message: "Not your order" });
        }
        res.status(200).json(order);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getMyOrders, getOrderById };
