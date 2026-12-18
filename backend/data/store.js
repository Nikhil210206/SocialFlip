// Tiny file-backed data store so the API works without a live MongoDB.
// Reads/writes the JSON files in backend/data.
const fs = require("fs");
const path = require("path");

const read = (file) => {
    const p = path.join(__dirname, file);
    try {
        return JSON.parse(fs.readFileSync(p, "utf-8"));
    } catch (err) {
        console.warn(`[store] could not read ${file}:`, err.message);
        return [];
    }
};

const write = (file, data) => {
    const p = path.join(__dirname, file);
    fs.writeFileSync(p, JSON.stringify(data, null, 2));
};

module.exports = { read, write };
