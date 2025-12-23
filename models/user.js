const mongoose = require('mongoose');
let passportLocalMongoose = require('passport-local-mongoose');

// Handle both CommonJS and ES module exports
if (passportLocalMongoose && typeof passportLocalMongoose === 'object') {
    passportLocalMongoose = passportLocalMongoose.default || passportLocalMongoose;
}

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true
    }
});

userSchema.plugin(passportLocalMongoose);

module.exports = mongoose.model('User', userSchema);