const express = require('express');
const mongoose = require('mongoose');
const { createClient } = require('redis');
const Review = require('../models/review'); // Adjust path to your models
const Listing = require('../models/listing');
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 1. Database Connection (Separate connection for Microservice)
async function main() {
    await mongoose.connect("mongodb://127.0.0.1:27017/wanderlust");
    console.log("✅ Review Service Connected to DB");
}
main();

// 2. Redis Client (Publisher)
const redisPublisher = createClient();
redisPublisher.connect();

// Route to handle Review Creation
app.post('/create/:listingId', async (req, res) => {
    try {
        const { listingId } = req.params;
        const { reviewData } = req.body; // Expecting { rating, comment }

        // Create Review
        const newReview = new Review(reviewData);
        const listing = await Listing.findById(listingId);
        
        listing.reviews.push(newReview);
        await newReview.save();
        await listing.save();

        // PUB/SUB: Publish event "review_added"
        const message = JSON.stringify({ listingId, review: newReview });
        await redisPublisher.publish('review_added', message);
        console.log(`[Microservice] Published event for Listing ${listingId}`);

        res.status(201).json({ message: "Review Added", review: newReview });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

app.listen(3001, () => {
    console.log("🚀 Review Microservice running on port 3001");
});