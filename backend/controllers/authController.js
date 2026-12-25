const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { legacyDemoEmails } = require("../config/runtime");
const { startSession, endSession } = require("../middleware/auth");
const { emailEnabled, hashToken, sendVerification, sendPasswordReset } = require("../utils/email");
const { badRequest, readText, readEmail, validatePassword } = require("../utils/input");

// Run a bcrypt comparison even when no user exists.
const timingHash = bcrypt.hashSync(require("node:crypto").randomBytes(32).toString("hex"), 10);

function logEmailFailure(error) {
    console.error("Email failed:", error.name, error.code || "");
}

function readToken(value) {
    if (typeof value !== "string" || !/^[a-f0-9]{64}$/.test(value)) throw badRequest("This link is not valid.");
    return hashToken(value);
}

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
    // The account works even if this email fails. Its owner can ask for another.
    if (emailEnabled) await sendVerification(user).catch(logEmailFailure);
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

async function forgotPassword(req, res) {
    const email = readEmail(req.body?.email);
    if (!emailEnabled) return res.status(503).json({ message: "Password reset is unavailable." });
    const user = await User.findOne({ email });
    if (user && !legacyDemoEmails.includes(email)) await sendPasswordReset(user).catch(logEmailFailure);
    // Say the same thing either way, so this form cannot reveal who has an account.
    res.json({ message: "If that email has an account, a link is on its way. It works for one hour." });
}

async function resetPassword(req, res) {
    const { token, password } = req.body || {};
    const resetTokenHash = readToken(token);
    validatePassword(password);
    const { passwordHash } = await new User().setPassword(password);
    // One update checks and uses up the link, so it cannot be used twice.
    const user = await User.findOneAndUpdate({ resetTokenHash, resetExpiresAt: { $gt: new Date() } }, {
        $set: { passwordHash, emailVerifiedAt: new Date() },
        $unset: { resetTokenHash: 1, resetExpiresAt: 1, verifyTokenHash: 1, verifyExpiresAt: 1 },
        $inc: { sessionVersion: 1 },
    });
    if (!user) return res.status(400).json({ message: "This link has expired or was already used. Ask for a new one." });
    endSession(res);
    res.sendStatus(204);
}

async function verifyEmail(req, res) {
    const verifyTokenHash = readToken(req.body?.token);
    const user = await User.findOneAndUpdate({ verifyTokenHash, verifyExpiresAt: { $gt: new Date() } }, {
        $set: { emailVerifiedAt: new Date() }, $unset: { verifyTokenHash: 1, verifyExpiresAt: 1 },
    });
    if (!user) return res.status(400).json({ message: "This link has expired or was already used. Ask for a new one." });
    res.sendStatus(204);
}

async function resendVerification(req, res) {
    if (!emailEnabled) return res.status(503).json({ message: "Email is unavailable." });
    if (req.user.emailVerifiedAt) return res.status(409).json({ message: "Your email is already confirmed." });
    try {
        await sendVerification(req.user);
    } catch (error) {
        logEmailFailure(error);
        return res.status(502).json({ message: "The email could not be sent. Try again later." });
    }
    res.json({ message: "Sent. Check your inbox." });
}

module.exports = { register, login, me, logout, forgotPassword, resetPassword, verifyEmail, resendVerification };
