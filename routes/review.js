const express= require("express");
const router = express.Router({mergeParams:true});
const wrapAsync=require("../utils/wrapasync.js");
const {validatereview,isLoggedIn,isReviewauthor}=require("../middleware.js");
const reviewcontroller =require("../controllers/review.js");


//Post Route for reviews
router.post("/",isLoggedIn,validatereview, wrapAsync(reviewcontroller.createReview));

 //Delete Route for reviews
router.delete("/:reviewId",isLoggedIn,isReviewauthor, wrapAsync(reviewcontroller.destroyreview));

module.exports=router;
