const ExpressError = require('../utils/ExpressError');

describe('ExpressError Utility', () => {
    test('should create an error with the correct status code and message', () => {
        const statusCode = 404;
        const message = "Page Not Found";
        const err = new ExpressError(statusCode, message);

        expect(err).toBeInstanceOf(Error);
        expect(err.statusCode).toBe(statusCode);
        expect(err.message).toBe(message);
    });

    test('should fail if status code is missing (sanity check)', () => {
        const message = "Server Error";
        const err = new ExpressError(undefined, message);
        expect(err.statusCode).toBeUndefined();
        expect(err.message).toBe(message);
    });
});