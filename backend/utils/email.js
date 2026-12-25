const { createHash, randomBytes } = require("node:crypto");
const { appOrigin, emailEnabled } = require("../config/runtime");

const hashToken = (token) => createHash("sha256").update(token).digest("hex");

function createToken(hours) {
    const token = randomBytes(32).toString("hex");
    return { token, hash: hashToken(token), expiresAt: new Date(Date.now() + hours * 60 * 60 * 1000) };
}

async function sendEmail(to, subject, text) {
    const response = await fetch((process.env.RESEND_BASE_URL || "https://api.resend.com") + "/emails", {
        method: "POST",
        headers: { Authorization: "Bearer " + process.env.RESEND_API_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [to], subject, text }),
        signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw Object.assign(new Error("The email provider refused the message."), { code: response.status });
}

// The token sits after the #, which browsers never send to a server or in a Referer header.
async function sendVerification(user) {
    const { token, hash, expiresAt } = createToken(24);
    await user.updateOne({ $set: { verifyTokenHash: hash, verifyExpiresAt: expiresAt } });
    await sendEmail(user.email, "Confirm your email for flipearn",
        "Open this link to confirm your email:\n\n" + appOrigin + "/verify-email#token=" + token +
        "\n\nIt works once, for 24 hours. If you didn't sign up for flipearn, ignore this email.");
}

async function sendPasswordReset(user) {
    const { token, hash, expiresAt } = createToken(1);
    await user.updateOne({ $set: { resetTokenHash: hash, resetExpiresAt: expiresAt } });
    await sendEmail(user.email, "Choose a new flipearn password",
        "Open this link to choose a new password:\n\n" + appOrigin + "/reset-password#token=" + token +
        "\n\nIt works once, for one hour. If you didn't ask for it, ignore this email and your password stays the same.");
}

module.exports = { emailEnabled, hashToken, sendVerification, sendPasswordReset };
