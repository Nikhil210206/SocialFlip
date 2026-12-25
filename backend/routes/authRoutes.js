const router = require("express").Router();
const { rateLimit } = require("express-rate-limit");
const auth = require("../controllers/authController");
const { requireAuth } = require("../middleware/auth");
const MongoRateLimitStore = require("../utils/mongoRateLimit");

function limitAttempts(name, options) {
    return rateLimit({
        standardHeaders: "draft-8",
        legacyHeaders: false,
        store: new MongoRateLimitStore(name),
        ...options,
    });
}

const authLimit = limitAttempts("auth", {
    windowMs: 15 * 60 * 1000,
    limit: 25,
    message: { message: "Too many sign-in or registration attempts. Try again later." },
});
const emailLimit = { windowMs: 60 * 60 * 1000, limit: 5, message: { message: "Too many emails requested. Try again later." } };
// Counts by address as well as by visitor, so nobody can flood one inbox.
const resetLimit = limitAttempts("reset", {
    ...emailLimit, keyGenerator: (req) => String(req.body?.email).trim().toLowerCase(),
});
const resendLimit = limitAttempts("resend", { ...emailLimit, keyGenerator: (req) => req.user.id });

router.post("/register", authLimit, auth.register);
router.post("/login", authLimit, auth.login);
router.post("/logout", auth.logout);
router.post("/forgot-password", authLimit, resetLimit, auth.forgotPassword);
router.post("/reset-password", authLimit, auth.resetPassword);
router.post("/verify-email", authLimit, auth.verifyEmail);
router.post("/resend-verification", requireAuth, resendLimit, auth.resendVerification);
router.get("/me", requireAuth, auth.me);

module.exports = router;
