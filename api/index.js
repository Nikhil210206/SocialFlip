const app = require("../backend/app");
const prepare = require("../backend/config/prepare");

// Vercel reuses a running instance, so its requests share one connection.
let ready;

function connect() {
    ready ??= prepare().catch((error) => {
        ready = undefined; // The next request tries again.
        throw error;
    });
    return ready;
}

module.exports = async function handler(req, res) {
    try {
        await connect();
    } catch (error) {
        console.error("Startup failed:", error.name === "Error" ? error.message : error.name);
        res.statusCode = 503;
        res.setHeader("Content-Type", "application/json");
        res.setHeader("Cache-Control", "no-store");
        return res.end(JSON.stringify({ message: "The service is unavailable. Please try again." }));
    }
    return app(req, res);
};
