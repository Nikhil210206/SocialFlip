const User = require("../models/User");
const { signToken } = require("../middleware/auth");

// POST /api/auth/register  { name, email, password }
const register = async (req, res) => {
    try {
        const { name, email, password } = req.body || {};
        if (!name || !email || !password) {
            return res
                .status(400)
                .json({ message: "name, email and password are required" });
        }
        if (password.length < 6) {
            return res
                .status(400)
                .json({ message: "Password must be at least 6 characters" });
        }
        const existing = await User.findOne({ email: email.toLowerCase() });
        if (existing) {
            return res.status(409).json({ message: "Email already registered" });
        }
        const user = new User({ name, email });
        await user.setPassword(password);
        await user.save();
        const token = signToken(user);
        res.status(201).json({ token, user: user.toSafeJSON() });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// POST /api/auth/login  { email, password }
const login = async (req, res) => {
    try {
        const { email, password } = req.body || {};
        if (!email || !password) {
            return res
                .status(400)
                .json({ message: "email and password are required" });
        }
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user || !(await user.verifyPassword(password))) {
            return res.status(401).json({ message: "Invalid email or password" });
        }
        const token = signToken(user);
        res.status(200).json({ token, user: user.toSafeJSON() });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// GET /api/auth/me   (requireAuth)
const me = async (req, res) => {
    res.status(200).json({ user: req.user.toSafeJSON() });
};

module.exports = { register, login, me };
