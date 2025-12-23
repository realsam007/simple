const { listingSchema, reviewSchema } = require('../schema');

describe('Joi Schema Validation', () => {
    
    describe('Listing Schema', () => {
        test('should validate a correct listing', () => {
            const validListing = {
                listing: {
                    title: "Test Villa",
                    description: "A lovely place",
                    location: "Goa",
                    country: "India",
                    price: 5000,
                    image: "http://example.com/image.png"
                }
            };
            const { error } = listingSchema.validate(validListing);
            expect(error).toBeUndefined();
        });

        test('should reject a listing with missing required fields', () => {
            const invalidListing = {
                listing: {
                    description: "Missing title",
                    price: 100
                }
            };
            const { error } = listingSchema.validate(invalidListing);
            expect(error).toBeDefined();
            // Joi error details usually contain the missing field name
            expect(error.details[0].message).toContain('title');
        });

        test('should reject negative price', () => {
            const invalidListing = {
                listing: {
                    title: "Test",
                    description: "Desc",
                    location: "Loc",
                    country: "Country",
                    price: -100 // Invalid
                }
            };
            const { error } = listingSchema.validate(invalidListing);
            expect(error).toBeDefined();
            // FIXED: Corrected the expected error message to match Joi's output
            expect(error.details[0].message).toContain('must be greater than or equal to 0');
        });
    });

    describe('Review Schema', () => {
        test('should validate a correct review', () => {
            const validReview = {
                review: {
                    rating: 4,
                    comment: "Great place!"
                }
            };
            const { error } = reviewSchema.validate(validReview);
            expect(error).toBeUndefined();
        });

        test('should reject rating outside 1-5 range', () => {
            const invalidReview = {
                review: {
                    rating: 6, // Too high
                    comment: "Amazing"
                }
            };
            const { error } = reviewSchema.validate(invalidReview);
            expect(error).toBeDefined();
        });
    });
});