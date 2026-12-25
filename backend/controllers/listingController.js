const mongoose = require("mongoose");
const Listing = require("../models/Listing");
const User = require("../models/User");
const { listingPlatforms } = require("../config/runtime");
const { badRequest, readText, readId, readAmount, readPage } = require("../utils/input");
const { publishedListings, sortNewest, pageSize, caseInsensitive, withdrawListing, sendPage } = require("../utils/listings");

async function getListings(req, res) {
    const page = readPage(req.query.page);
    const query = await publishedListings();
    if (req.query.platforms !== undefined) {
        const selected = readText(req.query.platforms, "Platforms", 120).split(",");
        query.platform.$in = listingPlatforms.filter((platform) => selected.includes(platform));
    }
    if (req.query.search !== undefined) {
        const search = readText(req.query.search, "Search", 120).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const match = { $regex: search, $options: "i" };
        query.$or = [{ title: match }, { username: match }, { platform: match }, { category: match }];
    }
    if (req.query.niche !== undefined) query.category = readText(req.query.niche, "Category", 40);
    if (req.query.monetized === "true") query.monetized = true;
    if (req.query.minFollowers !== undefined) {
        const count = Number(readText(req.query.minFollowers, "Minimum followers", 16));
        if (!Number.isSafeInteger(count) || count < 0) throw badRequest("Invalid minimum follower count.");
        query.followersCount = { $gte: count };
    }
    for (const [key, operator] of [["minPrice", "$gte"], ["maxPrice", "$lte"]]) {
        if (req.query[key] === undefined) continue;
        const value = Number(readText(req.query[key], "Price", 16));
        if (!Number.isFinite(value) || value < 0) throw badRequest("Invalid price filter.");
        query.price = { ...query.price, [operator]: value };
    }

    const results = await Listing.find(query).collation(caseInsensitive).sort(sortNewest)
        .skip((page - 1) * pageSize).limit(pageSize + 1);
    sendPage(res, results, (listing) => listing.toPublicJSON());
}

async function getMyListings(req, res) {
    const page = readPage(req.query.page);
    const results = await Listing.find({ seller: req.user._id }).select("+offers").sort(sortNewest)
        .skip((page - 1) * pageSize).limit(pageSize + 1);
    const accepted = results.flatMap(({ offers }) => offers.filter(({ status }) => status === "accepted").map(({ buyer }) => buyer));
    const emails = await emailsFor(accepted);
    sendPage(res, results, (listing) => ({
        ...listing.toPublicJSON(),
        offers: listing.offers.filter(({ buyer }) => buyer).map(({ buyer, buyerName, offerAmount, status, createdAt }) => ({
            buyerId: String(buyer), buyerName, offerAmount, status, createdAt,
            // The buyer's address appears only once the seller accepts.
            ...(status === "accepted" && { buyerEmail: emails.get(String(buyer)) }),
        })),
    }));
}

async function emailsFor(ids) {
    if (!ids.length) return new Map();
    const users = await User.find({ _id: { $in: ids } }).select("email");
    return new Map(users.map((user) => [user.id, user.email]));
}

async function getMyOffers(req, res) {
    const page = readPage(req.query.page);
    const results = await Listing.find({ "offers.buyer": req.user._id }).select("+offers").sort(sortNewest)
        .skip((page - 1) * pageSize).limit(pageSize + 1);
    const ownOffer = (listing) => listing.offers.find(({ buyer }) => buyer?.equals(req.user._id));
    const emails = await emailsFor(results.filter((listing) => listing.seller && ownOffer(listing).status === "accepted")
        .map(({ seller }) => seller));
    sendPage(res, results, (listing) => {
        const { offerAmount, status, createdAt } = ownOffer(listing);
        return {
            ...listing.toPublicJSON(),
            offer: {
                offerAmount, status, createdAt,
                ...(status === "accepted" && { sellerEmail: emails.get(String(listing.seller)) }),
            },
        };
    });
}

async function answerOffer(req, res) {
    const _id = readId(req.params.id);
    const buyer = new mongoose.Types.ObjectId(readId(req.params.buyerId));
    const status = req.body?.status;
    if (!["accepted", "declined"].includes(status)) throw badRequest("Accept or decline the offer.");
    // Offers from before this field existed have no status and still count as pending.
    const result = await Listing.updateOne({
        _id, seller: req.user._id, status: "verified",
        offers: { $elemMatch: { buyer, status: { $in: ["pending", null] } } },
    }, { $set: { "offers.$.status": status } });
    if (!result.modifiedCount) return res.status(409).json({ message: "This offer can no longer be answered." });
    res.sendStatus(204);
}

async function getListingById(req, res) {
    const listing = await Listing.findOne({ ...await publishedListings(), _id: readId(req.params.id) })
        .collation(caseInsensitive);
    if (!listing) return res.status(404).json({ message: "Listing not found." });
    res.json(listing.toPublicJSON());
}

function optionalCount(value, label) {
    if (value === undefined) return undefined;
    if (!Number.isSafeInteger(value) || value < 0) throw badRequest(label + " must be a nonnegative whole number.");
    return value;
}

async function createListing(req, res) {
    const body = req.body || {};
    const platform = readText(body.platform, "Platform", 30).toLowerCase();
    if (!listingPlatforms.includes(platform)) throw badRequest("This platform is unavailable for listings.");
    const followersCount = optionalCount(body.followersCount, "Followers");
    const engagement = body.engagement;
    if (typeof engagement !== "number" || !Number.isFinite(engagement) || engagement < 0 || engagement > 100) {
        throw badRequest("Engagement must be a number between 0 and 100.");
    }
    if (typeof body.monetized !== "boolean") throw badRequest("Invalid monetization status.");

    const audienceAgeRange = body.audienceAgeRange;
    if (audienceAgeRange !== undefined && !["13-17", "18-24", "25-34", "35-44", "45-54", "55-64", "65+"].includes(audienceAgeRange)) {
        throw badRequest("Invalid audience age range.");
    }

    const listing = await Listing.create({
        platform,
        title: readText(body.title, "Title", 150),
        username: readText(body.username, "Username", 100),
        followersCount,
        followers: followersCount?.toLocaleString("en-US"),
        engagement: String(engagement),
        category: readText(body.category, "Category", 40).toLowerCase(),
        country: readText(body.country, "Audience country", 100),
        monthlyViews: optionalCount(body.monthlyViews, "Monthly views"),
        audienceAgeRange,
        price: readAmount(body.price, "Price"),
        monetized: body.monetized,
        description: readText(body.description, "Description", 1000),
        seller: req.user._id,
    });
    res.status(201).json(listing.toPublicJSON());
}

async function addOffer(req, res) {
    const _id = readId(req.params.id);
    const offerAmount = readAmount(req.body?.offerAmount, "Offer");
    const published = await publishedListings();
    const result = await Listing.updateOne({
        ...published,
        _id,
        seller: { ...published.seller, $ne: req.user._id },
        "offers.buyer": { $ne: req.user._id },
        "offers.99": { $exists: false },
    }, {
        $push: { offers: { buyer: req.user._id, buyerName: req.user.name, offerAmount } },
    }, { collation: caseInsensitive });
    if (!result.modifiedCount) {
        const listing = await Listing.findOne({ ...published, _id }).collation(caseInsensitive).select("seller");
        if (!listing) return res.status(404).json({ message: "Listing not found." });
        if (listing.seller?.equals(req.user._id)) {
            return res.status(409).json({ message: "You cannot make an offer on your own listing." });
        }
        return res.status(409).json({ message: "This listing cannot accept another offer from you." });
    }
    res.status(201).json({ message: "Offer sent to the seller." });
}

async function withdraw(req, res) {
    const result = await withdrawListing(readId(req.params.id), req.user._id);
    if (!result.modifiedCount) return res.status(404).json({ message: "No active listing found to withdraw." });
    res.sendStatus(204);
}

module.exports = { getListings, getMyListings, getMyOffers, answerOffer, getListingById, createListing, addOffer, withdraw };
