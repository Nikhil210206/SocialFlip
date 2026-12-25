const Listing = require("../models/Listing");
const User = require("../models/User");
const { listingPlatforms, legacyDemoEmails } = require("../config/runtime");

async function legacySellerFilter() {
    const ids = await User.distinct("_id", { email: { $in: legacyDemoEmails } });
    return { $nin: ids, $type: "objectId" };
}

async function publishedListings() {
    return {
        status: "verified",
        reviewedAt: { $type: "date" },
        platform: { $in: listingPlatforms },
        seller: await legacySellerFilter(),
    };
}

const sortNewest = { createdAt: -1, _id: -1 };
const pageSize = 24;
const caseInsensitive = { locale: "en", strength: 2 };

async function withdrawListing(id, seller) {
    return Listing.updateOne(
        { _id: id, seller, status: { $in: ["pending", "verified"] } },
        { $set: { status: "withdrawn", verified: false } }
    );
}

function sendPage(res, results, serialize) {
    res.json({ listings: results.slice(0, pageSize).map(serialize), hasMore: results.length > pageSize });
}

module.exports = { withdrawListing, sendPage, legacySellerFilter, publishedListings, sortNewest, pageSize, caseInsensitive };
