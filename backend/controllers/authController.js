const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { legacyDemoEmails } = require("../config/runtime");
const { startSession, endSession } = require("../middleware/auth");
const { badRequest, readText, readEmail, validatePassword } = require("../utils/input");

// Run a bcrypt comparison even when no user exists.
const timingHash = bcrypt.hashSync(require("node:crypto").randomBytes(32).toString("hex"), 10);

async function register(req, res) {
    const { name, email, password } = req.body || {};
    const normalizedEmail = readEmail(email);
    if (legacyDemoEmails.includes(normalizedEmail)) throw badRequest("Use a different email address.");
    validatePassword(password);
    const user = new User({ name: readText(name, "Name", 100), email: normalizedEmail });
    await user.setPassword(password);
    try {
        await user.save();
    } catch (error) {
        if (error.code === 11000) return res.status(409).json({ message: "Email already registered." });
        throw error;
    }
    startSession(res, user);
    res.status(201).json({ user: user.toSafeJSON() });
}

async function login(req, res) {
    const { email, password } = req.body || {};
    const normalizedEmail = readEmail(email);
    if (typeof password !== "string" || !password) {
        throw badRequest("Enter a valid password.");
    }
    const user = await User.findOne({ email: normalizedEmail }).select("+passwordHash");
    const validPassword = await bcrypt.compare(password, user?.passwordHash || timingHash);
    if (!user || !validPassword || legacyDemoEmails.includes(user.email)) {
        return res.status(401).json({ message: "Invalid email or password." });
    }
    startSession(res, user);
    res.json({ user: user.toSafeJSON() });
}

function me(req, res) {
    res.json({ user: req.user.toSafeJSON() });
}

function logout(req, res) {
    endSession(res);
    res.sendStatus(204);
}

module.exports = { register, login, me, logout };
