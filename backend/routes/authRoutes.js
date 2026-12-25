const router = require("express").Router();
const { rateLimit } = require("express-rate-limit");
const { register, login, me, logout } = require("../controllers/authController");
const { requireAuth } = require("../middleware/auth");

const authLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 25,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message: "Too many sign-in or registration attempts. Try again later." },
});

router.post("/register", authLimit, register);
router.post("/login", authLimit, login);
router.post("/logout", logout);
router.get("/me", requireAuth, me);

module.exports = router;
