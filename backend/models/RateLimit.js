const mongoose = require("mongoose");

const rateLimitSchema = new mongoose.Schema({ _id: String, hits: Number, resetAt: Date }, { versionKey: false });

// MongoDB removes each counter soon after its window ends.
rateLimitSchema.index({ resetAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("RateLimit", rateLimitSchema);
