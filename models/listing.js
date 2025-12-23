const mongoose=require('mongoose');
const Review=require('./review');
const listingSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        
    },
    price: {
        type: Number,

    },
    location: {
        type: String,
    
    },
    image: {
        type: String,
         default: "https://images.unsplash.com/photo-1604223190546-a43e4c7f29d7?q=80&w=1169&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
        ,
        set:(v)=>
            v===""?"https://images.unsplash.com/photo-1604223190546-a43e4c7f29d7?q=80&w=1169&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
            :v 
        },
    country:{
        type: String
    },
    reviews:[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:"Review"
        }
    ]
});

listingSchema.post("findOneAndDelete",async(listing)=>{
    if(listing){
     await Review.deleteMany({_id: {$in: listing.reviews}})
    }
 
})

const Listing = mongoose.model('Listing', listingSchema);
module.exports = Listing;