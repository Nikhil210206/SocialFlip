const assert = require("node:assert/strict");
const { execFile, spawn } = require("node:child_process");
const { randomBytes } = require("node:crypto");
const { once } = require("node:events");
const { mkdtemp, rm } = require("node:fs/promises");
const http = require("node:http");
const net = require("node:net");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");
const { setTimeout: delay } = require("node:timers/promises");
const { promisify } = require("node:util");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const run = promisify(execFile);
const cwd = path.resolve(__dirname, "..");

async function availablePort() {
    const listener = net.createServer();
    listener.listen(0, "127.0.0.1");
    await once(listener, "listening");
    const port = listener.address().port;
    listener.close();
    await once(listener, "close");
    return port;
}

function startProcess(command, args, options) {
    const child = spawn(command, args, { cwd, stdio: ["ignore", "pipe", "pipe"], ...options });
    let output = "";
    for (const stream of [child.stdout, child.stderr]) {
        stream.on("data", (chunk) => { output = (output + chunk).slice(-3000); });
    }
    child.on("error", (error) => { output += error.message; });
    return { child, logs: () => output };
}

async function stopProcess(process) {
    if (!process?.child.pid || process.child.exitCode !== null || process.child.signalCode !== null) return;
    const exit = once(process.child, "exit");
    process.child.kill();
    const timer = setTimeout(() => process.child.kill("SIGKILL"), 6000).unref();
    await exit;
    clearTimeout(timer);
}

async function waitUntilReady(url, logs) {
    for (let attempt = 0; ; attempt++) {
        try {
            const response = await fetch(url + "/readyz", { signal: AbortSignal.timeout(1000) });
            if (response.ok) return;
        } catch {
            // Wait for the isolated API and its indexes.
        }
        assert.ok(attempt < 50, logs());
        await delay(100);
    }
}

test("Vercel serves pages with the same content policy as Express", async () => {
    const { headers } = require("../../vercel.json");
    const listener = require("../app").listen(0, "127.0.0.1");
    await once(listener, "listening");
    try {
        const response = await fetch("http://127.0.0.1:" + listener.address().port + "/healthz");
        const policy = headers[0].headers.find(({ key }) => key === "Content-Security-Policy").value;
        assert.equal(policy.replace(";upgrade-insecure-requests", ""), response.headers.get("Content-Security-Policy"));
    } finally {
        listener.close();
    }
});

test("publishes reviewed listings, keeps offers private, and disables checkout", { timeout: 60000 }, async () => {
    const dbPath = await mkdtemp(path.join(os.tmpdir(), "socialflip-test-"));
    const mongoPort = await availablePort();
    const apiPort = await availablePort();
    const portOrigin = "http://127.0.0.1:" + apiPort;
    const origin = "https://marketplace.example.test";
    const uri = "mongodb://127.0.0.1:" + mongoPort + "/socialflip_test";
    const env = {
        ...process.env,
        NODE_ENV: "production",
        MONGODB_URI: uri,
        APP_ORIGIN: origin,
        PORT: String(apiPort),
        JWT_SECRET: randomBytes(32).toString("hex"),
        LISTING_PLATFORMS: "youtube",
        TRUST_PROXY_HOPS: "0",
    };
    let database;
    let server;
    let vercel;
    let mailbox;
    let connection;

    async function request(method, endpoint, { body, cookie, status = 200, base = portOrigin } = {}) {
        const headers = { Origin: origin };
        if (body !== undefined) headers["Content-Type"] = "application/json";
        if (cookie) headers.Cookie = cookie;
        const response = await fetch(base + endpoint, {
            method, headers, body: body === undefined ? undefined : JSON.stringify(body),
            signal: AbortSignal.timeout(5000),
        });
        assert.equal(response.status, status, method + " " + endpoint);
        const json = response.headers.get("content-type")?.includes("application/json") ? await response.json() : null;
        return { response, json };
    }

    async function signIn(email, password, name) {
        const { response, json } = await request("POST", "/api/auth/" + (name ? "register" : "login"), {
            body: name ? { name, email, password } : { email, password },
            status: name ? 201 : 200,
        });
        const setCookie = response.headers.get("Set-Cookie");
        assert.match(setCookie, /^__Host-sf_session=/);
        assert.match(setCookie, /HttpOnly; Secure; SameSite=Strict/i);
        assert.equal(json.token, undefined);
        return { cookie: setCookie.split(";")[0], user: json.user };
    }

    try {
        database = startProcess("mongod", ["--dbpath", dbPath, "--bind_ip", "127.0.0.1", "--port", String(mongoPort)]);
        connection = await mongoose.createConnection(uri, { serverSelectionTimeoutMS: 10000 }).asPromise();
        server = startProcess(process.execPath, ["server.js"], { env });
        await waitUntilReady(portOrigin, () => server.logs() + database.logs());

        const password = randomBytes(24).toString("hex");
        await run(process.execPath, ["scripts/create-admin.js"], {
            cwd, env: { ...env, ADMIN_NAME: "Test reviewer", ADMIN_EMAIL: "reviewer@example.test", ADMIN_PASSWORD: password },
        });
        const { cookie: admin } = await signIn("reviewer@example.test", password);
        const seller = await signIn("seller@example.test", password, "Test seller");
        const buyer = await signIn("buyer@example.test", password, "Test buyer");

        const listingData = {
            title: "Test channel", platform: "youtube", username: "@test", country: "Canada",
            category: "tech", followersCount: 300, engagement: 4, price: 100, monetized: false,
            description: "Listing used by the isolated test.",
        };
        const legacyEmail = "admin@socialflip.app";
        const legacyAccount = await connection.collection("users").insertOne({
            name: "Seeded reviewer", role: "admin", email: legacyEmail, passwordHash: await bcrypt.hash(password, 10),
        });
        const legacyListing = await connection.collection("listings").insertOne({
            ...listingData, seller: legacyAccount.insertedId, status: "verified", reviewedAt: new Date(),
        });
        await request("POST", "/api/auth/login", { body: { email: legacyEmail, password }, status: 401 });
        await request("GET", "/api/listings/" + legacyListing.insertedId, { status: 404 });
        const { json: listing } = await request("POST", "/api/listings", { cookie: seller.cookie, body: listingData, status: 201 });
        const endpoint = "/api/listings/" + listing.id;
        const review = "/api/admin/listings/" + listing.id + "/verify";
        await request("GET", endpoint, { status: 404 });
        assert.deepEqual((await request("GET", "/api/listings")).json.listings, []);
        await request("PATCH", review, { cookie: buyer.cookie, body: { confirmed: true }, status: 403 });
        await request("PATCH", review, { cookie: admin, body: { confirmed: true } });

        const listings = (await request("GET", "/api/listings?search=Test&niche=tech")).json.listings;
        assert.deepEqual(listings.map((item) => item.id), [listing.id]);

        // Give the listing a legacy field so the test catches accidental secret serialization.
        await connection.collection("listings").updateOne({ _id: new mongoose.Types.ObjectId(listing.id) }, {
            $set: { credentials: { accountPassword: "test-only-legacy-field" } },
        });
        await request("POST", endpoint + "/offers", { cookie: buyer.cookie, body: { offerAmount: 80 }, status: 201 });
        await request("POST", endpoint + "/offers", { cookie: buyer.cookie, body: { offerAmount: 81 }, status: 409 });
        const publicListing = (await request("GET", endpoint)).json;
        assert.equal(publicListing.credentials, undefined);
        assert.equal(publicListing.offers, undefined);
        const ownListing = (await request("GET", "/api/listings?mine=1", { cookie: seller.cookie })).json.listings[0];
        assert.equal(ownListing.offers[0].offerAmount, 80);
        assert.equal(ownListing.credentials, undefined);
        const reviewQueue = (await request("GET", "/api/admin/listings", { cookie: admin })).json.listings;
        assert.deepEqual(reviewQueue.map((item) => item.id), [listing.id]);
        assert.equal(reviewQueue[0].credentials, undefined);

        await request("POST", "/api/checkout", { cookie: buyer.cookie, body: { listingId: listing.id }, status: 503 });
        assert.equal(await connection.collection("orders").countDocuments(), 0);
        assert.equal((await request("GET", endpoint)).json.status, "verified");
        await request("GET", "/api/orders/mine", { cookie: buyer.cookie, status: 404 });
        await request("PATCH", endpoint + "/withdraw", { cookie: buyer.cookie, status: 404 });

        // Nobody sees an email address until the seller accepts.
        const others = await signIn("other@example.test", password, "Other buyer");
        await request("POST", endpoint + "/offers", { cookie: others.cookie, body: { offerAmount: 70 }, status: 201 });
        const emails = /(seller|buyer|other)@example\.test/;
        const view = async (path, cookie) => JSON.stringify((await request("GET", path, { cookie })).json);
        for (const [path, cookie] of [["/api/listings?mine=1", seller.cookie], ["/api/offers", buyer.cookie], [endpoint, buyer.cookie]]) {
            assert.doesNotMatch(await view(path, cookie), emails);
        }
        const answer = endpoint + "/offers/" + buyer.user.id;
        await request("PATCH", answer, { cookie: buyer.cookie, body: { status: "accepted" }, status: 409 });
        await request("PATCH", answer, { cookie: seller.cookie, body: { status: "paid" }, status: 400 });
        // Offers saved by the previous version have no status.
        await connection.collection("listings").updateOne({ _id: new mongoose.Types.ObjectId(listing.id) }, { $unset: { "offers.0.status": 1 } });
        await request("PATCH", answer, { cookie: seller.cookie, body: { status: "accepted" }, status: 204 });
        await request("PATCH", answer, { cookie: seller.cookie, body: { status: "declined" }, status: 409 });
        await request("PATCH", endpoint + "/offers/" + others.user.id, { cookie: seller.cookie, body: { status: "declined" }, status: 204 });
        const { offers } = (await request("GET", "/api/listings?mine=1", { cookie: seller.cookie })).json.listings[0];
        assert.deepEqual(offers.map(({ status, buyerEmail }) => [status, buyerEmail]), [["accepted", "buyer@example.test"], ["declined", undefined]]);
        assert.equal((await request("GET", "/api/offers", { cookie: buyer.cookie })).json.listings[0].offer.sellerEmail, "seller@example.test");
        const declined = (await request("GET", "/api/offers", { cookie: others.cookie })).json.listings;
        assert.equal(declined[0].offer.status, "declined");
        assert.doesNotMatch(JSON.stringify(declined), emails);
        assert.doesNotMatch(await view(endpoint), emails);
        assert.doesNotMatch(await view("/api/listings"), emails);
        await request("GET", "/api/offers", { status: 401 });

        await request("PATCH", endpoint + "/withdraw", { cookie: seller.cookie, status: 204 });
        assert.equal((await request("GET", "/api/offers", { cookie: buyer.cookie })).json.listings[0].status, "withdrawn");
        await request("GET", endpoint, { status: 404 });
        await request("POST", "/api/auth/logout", { cookie: buyer.cookie, status: 204 });
        await request("POST", "/api/auth/forgot-password", { body: { email: "buyer@example.test" }, status: 503 });

        // The Vercel entry point, with an email provider that only records messages.
        const sent = [];
        mailbox = http.createServer(async (req, res) => {
            let body = "";
            for await (const chunk of req) body += chunk;
            sent.push(JSON.parse(body));
            res.end("{}");
        }).listen(0, "127.0.0.1");
        await once(mailbox, "listening");
        const vercelPort = await availablePort();
        const base = "http://127.0.0.1:" + vercelPort;
        vercel = startProcess(process.execPath, ["-e",
            "require('node:http').createServer(require('../api/index.js')).listen(process.env.PORT, '127.0.0.1')"], {
            env: {
                ...env, PORT: String(vercelPort), RESEND_API_KEY: "test-only", EMAIL_FROM: "flipearn@example.test",
                RESEND_BASE_URL: "http://127.0.0.1:" + mailbox.address().port,
            },
        });
        await waitUntilReady(base, vercel.logs);
        const linkToken = () => sent.at(-1).text.match(/#token=([a-f0-9]{64})/)[1];

        const joined = await request("POST", "/api/auth/register", { base, status: 201, body: { name: "New", email: "new@example.test", password } });
        const cookie = joined.response.headers.get("Set-Cookie").split(";")[0];
        assert.deepEqual(sent.map(({ to }) => to), [["new@example.test"]]);
        await request("POST", "/api/listings", { base, cookie, body: listingData, status: 403 });
        const verifyToken = linkToken();
        await request("POST", "/api/auth/verify-email", { base, body: { token: "0".repeat(64) }, status: 400 });
        await request("POST", "/api/auth/verify-email", { base, body: { token: verifyToken }, status: 204 });
        await request("POST", "/api/auth/verify-email", { base, body: { token: verifyToken }, status: 400 });
        assert.equal((await request("GET", "/api/auth/me", { base, cookie })).json.user.emailVerified, true);
        await request("POST", "/api/listings", { base, cookie, body: listingData, status: 201 });

        const forgot = (email) => request("POST", "/api/auth/forgot-password", { base, body: { email } });
        const known = await forgot("new@example.test");
        const unknown = await forgot("nobody@example.test");
        assert.deepEqual(known.json, unknown.json);
        assert.equal(sent.length, 2);
        const token = linkToken();
        const stored = await connection.collection("users").findOne({ email: "new@example.test" });
        assert.notEqual(stored.resetTokenHash, token);
        const newPassword = randomBytes(24).toString("hex");
        const reset = (body, status) => request("POST", "/api/auth/reset-password", { base, body, status });
        await reset({ token, password: "short" }, 400);
        await reset({ token, password: newPassword }, 204);
        await reset({ token, password: newPassword }, 400);
        await request("GET", "/api/auth/me", { base, cookie, status: 401 });
        await request("POST", "/api/auth/login", { base, body: { email: "new@example.test", password }, status: 401 });
        await request("POST", "/api/auth/login", { base, body: { email: "new@example.test", password: newPassword } });

        await forgot("new@example.test");
        const expired = linkToken();
        await connection.collection("users").updateOne({ email: "new@example.test" }, { $set: { resetExpiresAt: new Date(0) } });
        await reset({ token: expired, password: newPassword }, 400);

        // Both servers count attempts together.
        const counter = await connection.collection("ratelimits").findOne({ _id: /^auth:/ });
        await connection.collection("ratelimits").updateOne({ _id: counter._id }, { $set: { hits: 24 } });
        const guess = { email: "buyer@example.test", password: "wrong" };
        await request("POST", "/api/auth/login", { base, body: guess, status: 401 });
        await request("POST", "/api/auth/login", { body: guess, status: 429 });
    } finally {
        await stopProcess(server);
        await stopProcess(vercel);
        mailbox?.close();
        await connection?.close();
        await stopProcess(database);
        await rm(dbPath, { recursive: true, force: true });
    }
});
