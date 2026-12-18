const { read, write } = require("../data/store");

const LISTINGS_FILE = "listings.json";
const ORDERS_FILE = "orders.json";

// POST /api/checkout
// Body: { email, cardNumber, expiry, cvv, listingId }
// NOTE: payment card details are intentionally NOT stored. This is a mock
// checkout that records the order and simulates emailing the credentials.
const checkout = (req, res) => {
    const { email, listingId } = req.body || {};
    if (!email || !listingId) {
        return res
            .status(400)
            .json({ message: "email and listingId are required" });
    }

    const listings = read(LISTINGS_FILE);
    const listing = listings.find((l) => Number(l.id) === Number(listingId));
    if (!listing) {
        return res.status(404).json({ message: "Listing not found" });
    }

    const orders = read(ORDERS_FILE);
    const order = {
        orderId: `ord_${Date.now()}`,
        listingId: listing.id,
        title: listing.title,
        platform: listing.platform,
        username: listing.username,
        price: listing.price,
        verified: !!listing.verified,
        monetized: !!listing.monetized,
        buyerEmail: email,
        purchaseDate: new Date().toISOString(),
    };
    orders.push(order);
    write(ORDERS_FILE, orders);

    // Simulate the "credentials emailed" background job.
    res.status(201).json({
        success: true,
        message: `Purchase complete. Account credentials have been emailed to ${email}.`,
        order,
    });
};

module.exports = { checkout };
