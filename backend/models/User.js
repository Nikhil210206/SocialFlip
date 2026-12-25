const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        passwordHash: { type: String, required: true, select: false },
        role: { type: String, enum: ["user", "admin"], default: "user" },
        emailVerifiedAt: Date,
        // Raising this number signs the account out everywhere.
        sessionVersion: { type: Number, default: 0 },
        // Only hashes of emailed links are stored.
        resetTokenHash: { type: String, select: false },
        resetExpiresAt: { type: Date, select: false },
        verifyTokenHash: { type: String, select: false },
        verifyExpiresAt: { type: Date, select: false },
    },
    { timestamps: true }
);

// Hash a plain password and store it.
userSchema.methods.setPassword = async function (plain) {
    this.passwordHash = await bcrypt.hash(plain, 10);
    return this;
};

// Never leak the hash to the client.
userSchema.methods.toSafeJSON = function () {
    return {
        id: this._id,
        name: this.name,
        email: this.email,
        role: this.role,
        emailVerified: Boolean(this.emailVerifiedAt),
        createdAt: this.createdAt,
    };
};

module.exports = mongoose.model("User", userSchema);
