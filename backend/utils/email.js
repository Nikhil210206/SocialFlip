const nodemailer = require("nodemailer");

// Build a transport from env if SMTP is configured, otherwise null.
let transporter = null;
if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
    });
}

const FROM = process.env.SMTP_FROM || "SocialFlip <no-reply@socialflip.app>";

// Sends an email for real when SMTP is configured; otherwise logs it.
// Never throws to the caller — delivery failures must not break checkout.
const sendEmail = async ({ to, subject, text, html }) => {
    if (!transporter) {
        console.log(
            `[email] (simulated — set SMTP_* to send for real) -> ${to}: ${subject}`
        );
        return { simulated: true };
    }
    try {
        const info = await transporter.sendMail({ from: FROM, to, subject, text, html });
        console.log(`[email] sent to ${to}: ${info.messageId}`);
        return { simulated: false, messageId: info.messageId };
    } catch (err) {
        console.warn(`[email] failed to send to ${to}:`, err.message);
        return { simulated: false, error: err.message };
    }
};

// Convenience: the "credentials delivered" email after a purchase.
const sendCredentialsEmail = (to, listing, credentials) => {
    const lines = [
        `Thank you for your purchase on SocialFlip!`,
        ``,
        `Account: ${listing.title} (${listing.username})`,
        `Platform: ${listing.platform}`,
        ``,
        `Here are your account credentials:`,
        `  Login email:    ${credentials.accountEmail || "—"}`,
        `  Password:       ${credentials.accountPassword || "—"}`,
        `  Recovery email: ${credentials.recoveryEmail || "—"}`,
        credentials.notes ? `  Notes:          ${credentials.notes}` : ``,
        ``,
        `Please change the password as soon as you log in.`,
    ];
    return sendEmail({
        to,
        subject: `Your SocialFlip purchase: ${listing.title}`,
        text: lines.join("\n"),
    });
};

module.exports = { sendEmail, sendCredentialsEmail };
