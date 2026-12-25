require("dotenv").config({ quiet: true });

const mongoose = require("mongoose");
const path = require("node:path");
const { existsSync } = require("node:fs");
const { isProduction } = require("./config/runtime");
const prepare = require("./config/prepare");
const app = require("./app");

const index = path.resolve(__dirname, "../frontend/page1-landing/dist/index.html");

async function start() {
    if (isProduction && !existsSync(index)) throw new Error("Build the frontend before starting production.");
    await prepare();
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
