const session = require('express-session');
const flash = require('connect-flash');
const passport = require('passport');
const LocalStrategy = require('passport-local');
const User = require('./models/user');

// Session configuration
const sessionOptions = {
    secret: process.env.SESSION_SECRET || 'mysupersecretcode',
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true
    }
};

const express = require('express');
const app = express();
const mongoose = require('mongoose');
const Listing = require('./models/listing');
const path = require('path');
const methodOverride = require('method-override');
const ejsMate = require('ejs-mate');
const wrapAsync = require('./utils/wrapAsync.js');
const ExpressError = require('./utils/ExpressError.js');
const { listingSchema } = require('./schema.js');
const Review = require('./models/review.js');

app.use(session(sessionOptions));
app.use(flash());

// Passport configuration
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// Flash messages and user info middleware
app.use((req, res, next) => {
    res.locals.success = req.flash('success');
    res.locals.error = req.flash('error');
    res.locals.currUser = req.user;
    next();
});

app.use(methodOverride("_method"))
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));    
app.use(express.urlencoded({ extended: true }));        
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname, "/public")));

// MongoDB Connection
async function main() {
    const mongoUrl = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/wanderlust";
    await mongoose.connect(mongoUrl);
}
main().then(() => {
    console.log("Connected To Database");
}).catch((err) => {
    console.log(err);
})

const validateListing = ((req, res, next) => {
    let { error } = listingSchema.validate(req.body);
    if (error) {
        throw new ExpressError(400, error);
    } else {
        next();
    }
})

const { isLoggedIn } = require('./middleware.js');

const userRouter = require('./routes/user.js');
app.use('/', userRouter);

app.get('/', ((req, res) => {
    res.redirect('/listings');
}))

app.get('/listings', isLoggedIn, wrapAsync(async (req, res) => {
    const allListings = await Listing.find({});
    res.render('listings/index', { allListings });
}))

app.get('/listings/new', isLoggedIn, (req, res) => {
    res.render('listings/new.ejs');
})

app.get('/listings/:id', isLoggedIn, wrapAsync(async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id).populate("reviews");
    
    if (!listing) {
        req.flash('error', 'Listing not found');
        return res.redirect('/listings');
    }
    
    res.render('listings/show.ejs', { listing });
}))

app.post('/listings', validateListing, isLoggedIn, wrapAsync(async (req, res, next) => {
    const newListing = new Listing(req.body.listing);
    await newListing.save();
    req.flash('success', 'New listing created!');
    res.redirect('/listings');
}))

app.get('/listings/edit/:id', isLoggedIn, wrapAsync(async (req, res) => {
    let { id } = req.params;
    let currListing = await Listing.findById(id);
    
    if (!currListing) {
        req.flash('error', 'Listing not found');
        return res.redirect('/listings');
    }
    
    res.render('listings/edit.ejs', { currListing });
}))

app.put('/listings/:id', validateListing, isLoggedIn, wrapAsync(async (req, res) => {
    let { id } = req.params;
    await Listing.findByIdAndUpdate(id, { ...req.body.listing });
    req.flash('success', 'Listing updated!');
    res.redirect(`/listings/${id}`);
}))

app.delete('/listings/:id', isLoggedIn, wrapAsync(async (req, res) => {
    let { id } = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash('success', 'Listing deleted!');
    res.redirect('/listings');
}))

// Direct Review Creation (no microservice)
app.post('/listings/:id/reviews', isLoggedIn, wrapAsync(async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);
    const newReview = new Review(req.body.review);
    
    listing.reviews.push(newReview);
    await newReview.save();
    await listing.save();
    
    req.flash('success', 'Review added!');
    res.redirect(`/listings/${id}`);
}))

app.delete('/listings/:id/reviews/:reviewId', isLoggedIn, wrapAsync(async(req,res)=>{
    let {id, reviewId} = req.params;
    await Listing.findByIdAndUpdate(id, {$pull: {reviews: reviewId}});
    await Review.findByIdAndDelete(reviewId);
    req.flash('success', 'Review deleted!');
    res.redirect(`/listings/${id}`);
}))

app.use((req, res, next) => {
    next(new ExpressError(404, "Page Not Found!"));
});

app.use((err, req, res, next) => {
    const { statusCode = 500, message = "Something went wrong!" } = err;
    res.status(statusCode).render('error.ejs', { err });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

module.exports = app;