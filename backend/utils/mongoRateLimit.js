const { createHash } = require("node:crypto");
const RateLimit = require("../models/RateLimit");

// Counts attempts in MongoDB, so every running copy of the API shares one limit.
class MongoRateLimitStore {
    constructor(prefix) {
        this.prefix = prefix;
    }

    init({ windowMs }) {
        this.windowMs = windowMs;
    }

    id(key) {
        return this.prefix + ":" + createHash("sha256").update(key).digest("hex");
    }

    async increment(key, retry = true) {
        const now = new Date();
        const active = { $gt: ["$resetAt", now] };
        try {
            const { hits, resetAt } = await RateLimit.collection.findOneAndUpdate({ _id: this.id(key) }, [{
                $set: {
                    hits: { $cond: [active, { $add: ["$hits", 1] }, 1] },
                    resetAt: { $cond: [active, "$resetAt", new Date(now.getTime() + this.windowMs)] },
                },
            }], { upsert: true, returnDocument: "after" });
            return { totalHits: hits, resetTime: resetAt };
        } catch (error) {
            // Two first attempts can race to create the counter.
            if (retry && error.code === 11000) return this.increment(key, false);
            throw error;
        }
    }

    async decrement(key) {
        await RateLimit.collection.updateOne({ _id: this.id(key), hits: { $gt: 0 } }, { $inc: { hits: -1 } });
    }

    async resetKey(key) {
        await RateLimit.collection.deleteOne({ _id: this.id(key) });
    }
}

module.exports = MongoRateLimitStore;
