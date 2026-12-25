const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { appOrigin, cookieName, cookieOptions, sessionDuration, legacyDemoEmails, emailEnabled } = require("../config/runtime");

const tokenOptions = { algorithm: "HS256", issuer: "socialflip", audience: "socialflip-web" };

function startSession(res, user) {
    const token = jwt.sign({ v: user.sessionVersion ?? 0 }, process.env.JWT_SECRET, {
        ...tokenOptions,
        subject: user.id,
        expiresIn: sessionDuration / 1000,
    });
    res.cookie(cookieName, token, { ...cookieOptions, maxAge: sessionDuration });
}

function endSession(res) {
    res.clearCookie(cookieName, cookieOptions);
}

async function requireAuth(req, res, next) {
    const token = req.headers.cookie?.split(";")
        .map((value) => value.trim()).find((value) => value.startsWith(cookieName + "="))
        ?.slice(cookieName.length + 1);

    if (!token) return res.status(401).json({ message: "Authentication required." });

    let userId;
    let version;
    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: [tokenOptions.algorithm],
            issuer: tokenOptions.issuer,
            audience: tokenOptions.audience,
        });
        userId = payload.sub;
        version = payload.v ?? 0;
    } catch (error) {
        if (!(error instanceof jwt.JsonWebTokenError)) throw error;
        return res.status(401).json({ message: "Session expired. Please sign in again." });
    }

    const user = await User.findById(userId);
    if (!user || legacyDemoEmails.includes(user.email)) {
        return res.status(401).json({ message: "Authentication required." });
    }
    if (version !== (user.sessionVersion ?? 0)) {
        return res.status(401).json({ message: "Session expired. Please sign in again." });
    }
    req.user = user;
    next();
}

function requireAdmin(req, res, next) {
    if (req.user.role !== "admin") {
        return res.status(403).json({ message: "Admin access required." });
    }
    next();
}

// Trading can share an email address, so it has to be confirmed first. Without an email provider nobody could confirm.
function requireVerifiedEmail(req, res, next) {
    if (emailEnabled && !req.user.emailVerifiedAt) {
        return res.status(403).json({ message: "Confirm your email first. The link is in the message we sent you." });
    }
    next();
}

function checkOrigin(req, res, next) {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
    const origin = req.get("Origin");
    if (origin !== appOrigin) return res.status(403).json({ message: "Request origin is not allowed." });
    next();
}

module.exports = { startSession, endSession, requireAuth, requireAdmin, requireVerifiedEmail, checkOrigin };
