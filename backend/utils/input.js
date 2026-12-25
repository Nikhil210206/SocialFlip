const mongoose = require("mongoose");

function badRequest(message) {
    return Object.assign(new Error(message), { status: 400 });
}

function readText(value, label, maxLength) {
    if (typeof value !== "string" || !value.trim() || value.trim().length > maxLength) {
        throw badRequest(label + " is required and must have at most " + maxLength + " characters.");
    }
    return value.trim();
}

function readEmail(value) {
    const email = readText(value, "Email", 254).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw badRequest("Enter a valid email address.");
    return email;
}

function validatePassword(password) {
    if (typeof password !== "string" || Array.from(password).length < 15 || Buffer.byteLength(password) > 72) {
        throw badRequest("Use at least 15 characters and at most 72 bytes for your password.");
    }
}

function readId(value) {
    if (!mongoose.isObjectIdOrHexString(value)) throw badRequest("Invalid listing ID.");
    return value;
}

function readAmount(value, label) {
    const cents = Math.round(value * 100);
    if (typeof value !== "number" || !Number.isFinite(value) ||
        value < 0.01 || value > 100000000 || Math.abs(value * 100 - cents) > 0.00001) {
        throw badRequest(label + " must be a positive dollar amount with up to two decimals.");
    }
    return cents / 100;
}

function readPage(value) {
    if (value === undefined) return 1;
    if (typeof value !== "string" || !/^[1-9][0-9]{0,3}$/.test(value)) {
        throw badRequest("Invalid page number.");
    }
    return Number(value);
}

module.exports = { badRequest, readText, readEmail, validatePassword, readId, readAmount, readPage };
