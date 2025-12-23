const mongoose=require('mongoose');
const initData=require('./data.js');
const Listing = require('../models/listing.js');
async function main() {
    await mongoose.connect("mongodb://127.0.0.1:27017/wanderlust");
    console.log("Connected to Database");
}
main();

const initializeDatabase = async () => {
        // Clear existing listings
        await Listing.deleteMany({});
        console.log("Existing listings cleared.");

        // Insert initial data
        const result = await Listing.insertMany(initData.data);
        console.log("Database initialized with data:", result);
    
}
initializeDatabase().then(() => {   
    console.log("Database initialization complete.");
    mongoose.connection.close();
}).catch((err) => {
    console.error("Error during database initialization:", err);
    mongoose.connection.close();
}   );