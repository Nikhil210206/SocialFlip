require("dotenv").config({ quiet: true });

const express = require("express");
const helmet = require("helmet");
const mongoose = require("mongoose");
const path = require("node:path");
const { existsSync } = require("node:fs");
const { rateLimit } = require("express-rate-limit");
const connectDB = require("./config/db");
const { isProduction, listingPlatforms, validateStartup } = require("./config/runtime");
const { checkOrigin } = require("./middleware/auth");
const User = require("./models/User");
const Listing = require("./models/Listing");

const app = express();
const dist = path.resolve(__dirname, "../frontend/page1-landing/dist");
const index = path.join(dist, "index.html");

app.set("trust proxy", Number(process.env.TRUST_PROXY_HOPS || 0));
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
            fontSrc: ["'self'", "https://fonts.gstatic.com"],
            imgSrc: ["'self'", "data:"],
            upgradeInsecureRequests: isProduction ? [] : null,
        },
    },
    strictTransportSecurity: isProduction ? undefined : false,
}));

app.get("/healthz", (_req, res) => res.sendStatus(200));
app.get("/readyz", async (_req, res) => {
    try {
        if (mongoose.connection.readyState !== 1) return res.sendStatus(503);
        await mongoose.connection.db.admin().command({ ping: 1 }, { timeoutMS: 1000 });
        res.sendStatus(200);
    } catch {
        res.sendStatus(503);
    }
});

app.use("/api", (_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
});
// Purchases and credential access stay off until there is a real payment and transfer flow.
app.post("/api/checkout", (_req, res) => {
    res.status(503).json({ message: "Checkout is currently unavailable." });
});
app.use("/api", rateLimit({
    windowMs: 60 * 1000,
    limit: 180,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message: "Too many requests. Try again later." },
}));
app.use("/api", checkOrigin, express.json({ limit: "16kb", inflate: false }));
app.get("/api/config", (_req, res) => res.json({ listingPlatforms }));
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/listings", require("./routes/listingRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api", (_req, res) => res.status(404).json({ message: "Endpoint not found." }));

app.use("/assets", express.static(path.join(dist, "assets"), { immutable: true, maxAge: "1y", fallthrough: false }));
app.use(express.static(dist, { index: false }));
app.get("/{*path}", (_req, res, next) => {
    if (!existsSync(index)) return next();
    res.set("Cache-Control", "no-cache").sendFile(index);
});
app.use((_req, res) => res.sendStatus(404));

app.use((error, _req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.type === "entity.parse.failed") return res.status(400).json({ message: "Invalid JSON." });
    if (error.status === 400) return res.status(400).json({ message: error.message });
    if (error.status === 415) return res.status(415).json({ message: "Unsupported content encoding." });
    if (error.status === 413) return res.status(413).json({ message: "Request is too large." });
    if (error.status === 404) return res.status(404).json({ message: "Resource not found." });
    console.error("Request failed:", error.name, error.code || "");
    res.status(500).json({ message: "Something went wrong. Please try again." });
});

async function start() {
    validateStartup();
    if (isProduction && !existsSync(index)) throw new Error("Build the frontend before starting production.");
    await connectDB();
    await Promise.all([User.init(), Listing.init()]);
    const port = Number(process.env.PORT || 5050);
    const server = await new Promise((resolve, reject) => {
        const listener = app.listen(port, () => resolve(listener));
        listener.once("error", reject);
    });
    console.log("SocialFlip is listening on port " + port);
    for (const signal of ["SIGINT", "SIGTERM"]) {
        process.once(signal, () => {
            const timeout = setTimeout(() => process.exit(1), 10000).unref();
            server.close(async () => {
                try {
                    await mongoose.disconnect();
                    clearTimeout(timeout);
                } catch {
                    process.exitCode = 1;
                }
            });
        });
    }
}

start().catch(async (error) => {
    console.error("Startup failed:", error.name === "Error" ? error.message : error.name);
    await mongoose.disconnect();
    process.exitCode = 1;
});
