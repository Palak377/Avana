if(process.env.NODE_ENV != "production"){
  require('dotenv').config();
}


const express= require("express");
const app = express();
const mongoose= require("mongoose");
// const mongourl='mongodb://127.0.0.1:27017/wanderlust';
const path = require("path");
const methodOverride= require("method-override");
const ejsmate=require("ejs-mate");
const ExpressError=require("./utils/ExpressError.js");
const session=require("express-session");
const flash=require("connect-flash");
const passport= require("passport");
const localStrategy = require("passport-local");
const User = require("./models/user.js");
const MongoStore = require('connect-mongo');


const listingRouter=require("./routes/listing.js");
const reviewsRouter=require("./routes/review.js");
const userRouter = require("./routes/user.js");
const dburl=process.env.ATLAS_DB_URL;

main()
    .then(()=>{
        console.log("connected to DB");
    })
    .catch(err => console.log(err));

async function main() {
  await mongoose.connect(dburl);
}

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.engine('ejs',ejsmate);
app.use(express.static(path.join(__dirname,"public")));


// //home route
// app.get("/",(req,res)=>{
//     res.send("home root is working");
// });

const store= MongoStore.create({
  mongoUrl:dburl,
  crypto:{
    secret:process.env.SECRET,
  },
  touchAfter:24*3600,
});

store.on("error",()=>{
  console.log("ERROR IN MONGO SESSION STORE",err)
})

const sessionOptions={
  store,
  secret:process.env.SECRET,
  resave:false,
  saveUninitialized:true,
  cookie:{
    expires:Date.now()+7*24*60*60*1000,
    maxAge:7*24*60*60*1000,
    httpOnly:true,
  }
};

app.use(session(sessionOptions));
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());
passport.use(new localStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


app.use((req,res,next)=>{
  res.locals.success=req.flash("success");
  res.locals.error=req.flash("error");
  res.locals.curruser=req.user;
  next();
});




// app.get("/demouser",async(req,res)=>{
//   let fakeUser = new User({
//     email:"student@gmail.com",
//     username:"Student",
//   })
//   let registereduser= await User.register(fakeUser,"helloworld");
//   res.send(registereduser);
// })

//Route for listing.js
app.use("/listings",listingRouter);

//Route for review.js
app.use("/listings/:id/reviews",reviewsRouter);

app.use("/",userRouter);


//Handaling error 
app.all(/.*/, (req, res, next) => {
  next(new ExpressError(404, "Page not found"));
});

 app.use((err,req,res,next)=>{
  let{statusCode =500 ,message="Something went wrong"}=err;
  res.status(statusCode).render("error.ejs",{message});
 })

app.listen(8080,()=>{
    console.log("server is listening to port 8080");
});

// app.get("/testListing",async(req,res)=>{
//     let samplelisting= new Listing(  {
//     title: "Cozy Beachfront Cottage",
//     description:
//       "Escape to this charming beachfront cottage for a relaxing getaway. Enjoy stunning ocean views and easy access to the beach.",
//     image: {
//       filename: "listingimage",
//       url: "https://images.unsplash.com/photo-1552733407-5d5c46c3bb3b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTB8fHRyYXZlbHxlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&w=800&q=60",
//     },
//     price: 1500,
//     location: "Malibu",
//     country: "United States",
//   })
//   await samplelisting.save();
// });
