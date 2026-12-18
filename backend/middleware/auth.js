const jwt = require("jsonwebtoken");
const User = require("../models/User");

const JWT_SECRET = process.env.JWT_SECRET || "dev-insecure-secret-change-me";

const signToken = (user) =>
    jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, {
        expiresIn: "7d",
    });

// Require a valid Bearer token; attaches req.user.
const requireAuth = async (req, res, next) => {
    try {
        const header = req.headers.authorization || "";
        const token = header.startsWith("Bearer ") ? header.slice(7) : null;
        if (!token) {
            return res.status(401).json({ message: "Authentication required" });
        }
        const payload = jwt.verify(token, JWT_SECRET);
        const user = await User.findById(payload.id);
        if (!user) {
            return res.status(401).json({ message: "Invalid token" });
        }
        req.user = user;
        next();
    } catch (err) {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
};

// Attaches req.user if a valid token is present, but does not require it.
const optionalAuth = async (req, res, next) => {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return next();
    try {
        const payload = jwt.verify(token, JWT_SECRET);
        req.user = await User.findById(payload.id);
    } catch (err) {
        // ignore bad token on optional routes
    }
    next();
};

// Require an authenticated admin.
const requireAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
    }
    next();
};

module.exports = { signToken, requireAuth, optionalAuth, requireAdmin, JWT_SECRET };
