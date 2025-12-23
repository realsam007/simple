const { number } = require('joi');
const mongoose=require('mongoose');
const { create } = require('./listing');
const { type } = require('../schema');
const reviewSchema = mongoose.Schema({
    comment: String,
    rating:{
        type: Number,
        min:1,
        max:5,

    },
    createdAt:{
        type: Date,
        default: Date.now()
    }
});
const Review=mongoose.model("Review",reviewSchema);
module.exports=Review;