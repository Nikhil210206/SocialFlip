const Listing = require("../models/Listing");
const User = require("../models/User");
const { listingPlatforms } = require("../config/runtime");
const { badRequest, readId, readPage } = require("../utils/input");
const { legacySellerFilter, sortNewest, pageSize, caseInsensitive, withdrawListing, sendPage } = require("../utils/listings");

async function listAll(req, res) {
    const page = readPage(req.query.page);
    const results = await Listing.find({ seller: await legacySellerFilter() }).populate("seller", "name email")
        .sort(sortNewest).skip((page - 1) * pageSize).limit(pageSize + 1);
    sendPage(res, results, (listing) => ({
        ...listing.toPublicJSON(),
        sellerName: listing.seller?.name,
        sellerEmail: listing.seller?.email,
        canReview: Boolean(listing.seller) && listingPlatforms.includes(listing.platform?.toLowerCase()),
    }));
}

async function verifyListing(req, res) {
    if (req.body?.confirmed !== true || Object.keys(req.body).length !== 1) {
        throw badRequest("Confirm that you reviewed the listing and its eligibility.");
    }
    const eligible = {
        _id: readId(req.params.id),
        seller: await legacySellerFilter(),
        platform: { $in: listingPlatforms },
        status: { $in: ["pending", "verified"] },
        reviewedAt: null,
    };
    const candidate = await Listing.findOne(eligible).collation(caseInsensitive).select("seller");
    if (!candidate || !await User.exists({ _id: candidate.seller })) {
        return res.status(409).json({ message: "This listing is unavailable for review or was already reviewed." });
    }
    const listing = await Listing.findOneAndUpdate({ ...eligible, seller: candidate.seller }, {
        $set: { status: "verified", verified: true, reviewedAt: new Date(), reviewedBy: req.user._id },
    }, { returnDocument: "after", collation: caseInsensitive });
    if (!listing) return res.status(409).json({ message: "This listing is unavailable for review or was already reviewed." });
    res.json(listing.toPublicJSON());
}

async function withdraw(req, res) {
    const result = await withdrawListing(readId(req.params.id), await legacySellerFilter());
    if (!result.modifiedCount) return res.status(404).json({ message: "No active listing found to withdraw." });
    res.sendStatus(204);
}

module.exports = { listAll, verifyListing, withdraw };
