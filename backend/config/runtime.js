const isProduction = process.env.NODE_ENV === "production";
const cookieName = isProduction ? "__Host-sf_session" : "sf_session";
const cookieOptions = { httpOnly: true, secure: isProduction, sameSite: "strict", path: "/" };
const sessionDuration = 8 * 60 * 60 * 1000;
const legacyDemoEmails = ["admin@socialflip.app", "demo@socialflip.app"];
const supportedPlatforms = ["youtube", "tiktok", "twitter", "facebook", "linkedin", "pinterest", "snapchat", "twitch"];
const listingPlatforms = [...new Set((process.env.LISTING_PLATFORMS || "")
    .split(",").map((value) => value.trim().toLowerCase()).filter(Boolean))];
const appOrigin = process.env.APP_ORIGIN || "http://localhost:5173";
const emailEnabled = Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
const contactEmail = process.env.CONTACT_EMAIL || null;

function validateStartup() {
    if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is required.");
    if (!/^[a-f0-9]{64,}$/i.test(process.env.JWT_SECRET || "")) {
        throw new Error("JWT_SECRET must contain at least 64 hexadecimal characters.");
    }
    const origin = new URL(appOrigin);
    if (origin.origin !== appOrigin || !["http:", "https:"].includes(origin.protocol) ||
        (isProduction && origin.protocol !== "https:")) {
        throw new Error("APP_ORIGIN must be the site's origin, using HTTPS in production.");
    }
    if (listingPlatforms.some((platform) => !supportedPlatforms.includes(platform))) {
        throw new Error("LISTING_PLATFORMS contains an unsupported platform.");
    }
    if (process.env.TRUST_PROXY_HOPS !== undefined && !/^[0-9]+$/.test(process.env.TRUST_PROXY_HOPS)) {
        throw new Error("TRUST_PROXY_HOPS must be a nonnegative integer.");
    }
    if (Boolean(process.env.RESEND_API_KEY) !== Boolean(process.env.EMAIL_FROM)) {
        throw new Error("Set both RESEND_API_KEY and EMAIL_FROM, or neither.");
    }
}

module.exports = { isProduction, appOrigin, cookieName, cookieOptions, sessionDuration, legacyDemoEmails, listingPlatforms, emailEnabled, contactEmail, validateStartup };
