const express= require("express");
const router = express.Router();
const wrapAsync=require("../utils/wrapasync.js");
const listingcontroller =require("../controllers/listing.js");
const {isLoggedIn,isOwner,validatelisting} = require("../middleware.js");
const multer  = require('multer');
const {storage}=require("../cloudConfig.js");
const upload = multer({ storage })

//New Route
router.get("/new", isLoggedIn,listingcontroller.rendernewForm);

router
    .route("/")
    .get( wrapAsync(listingcontroller.index))//Index Route
    .post(isLoggedIn,upload.single('listing[image]'),validatelisting,wrapAsync(listingcontroller.createlisting));//Create Route
    
router.get("/search", wrapAsync(listingcontroller.searchListing));//Search Route

// ✅ Route to show listings by category
router.get("/category/:category", wrapAsync(listingcontroller.listingsByCategory));


router
    .route("/:id")
    .get( wrapAsync(listingcontroller.showlisting)) //Show Route
    .put( isLoggedIn,isOwner,upload.single('listing[image]'),validatelisting,wrapAsync(listingcontroller.updatelisting))//Update Route
    .delete(isLoggedIn, isOwner,wrapAsync(listingcontroller.destroylisting))//Delete Route



//Edit Route
router.get("/:id/edit", isLoggedIn,isOwner,wrapAsync(listingcontroller.renderEditForm));

module.exports=router;