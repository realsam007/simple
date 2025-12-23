const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const Listing = require('../models/listing');

let mongoServer;
jest.setTimeout(30000); // 30 seconds

// Setup in-memory database before all tests
beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
});

// Cleanup after each test
afterEach(async () => {
    await Listing.deleteMany();
});

// Teardown after all tests
afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});

describe('Listing Model Test', () => {
    
    test('should create and save a listing successfully', async () => {
        const listingData = {
            title: "Unit Test House",
            description: "Testing description",
            price: 1000,
            location: "Test City",
            country: "Testland"
        };
        const validListing = new Listing(listingData);
        const savedListing = await validListing.save();

        expect(savedListing._id).toBeDefined();
        expect(savedListing.title).toBe(listingData.title);
        expect(savedListing.price).toBe(listingData.price);
    });

    test('should fail validation if required fields are missing', async () => {
        const listingWithoutTitle = new Listing({
            description: "No title here"
        });

        let err;
        try {
            await listingWithoutTitle.save();
        } catch (error) {
            err = error;
        }

        expect(err).toBeDefined();
        expect(err.errors.title).toBeDefined();
    });

    test('should apply default image if image string is empty', async () => {
        // Your model has a setter that replaces empty string with a default URL
        const listingWithEmptyImage = new Listing({
            title: "Default Image House",
            image: "" // Empty string should trigger the setter
        });
        
        // Note: Setters run on construction or modification
        const defaultUrl = "https://images.unsplash.com/photo-1604223190546-a43e4c7f29d7?q=80&w=1169&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D";
        
        expect(listingWithEmptyImage.image).toBe(defaultUrl);
    });
});