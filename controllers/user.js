const User = require("../models/user.js");

module.exports.renderSignUpForm =(req,res)=>{
    res.render("user/signup.ejs");
};

module.exports.signup=async(req,res)=>{
    try{
        let {username,email,password}=req.body;
        const newUser = new User({email,username});
        const registereduser= await User.register(newUser,password);
        console.log(registereduser);
        req.login(registereduser,(err)=>{
           if(err){
            return next(err);
            }
            req.flash("success","Welcome to Wanderlust !");
            res.redirect("/listings");
        })
    }catch(e){
        req.flash("error",e.message);
        res.redirect("/signup");
    }
   
};

module.exports.renderLoginForm =(req,res)=>{
    res.render("user/login.ejs");
};

module.exports.login=async(req,res)=>{
       req.flash("success","Welcome to Wanderlust!");
       let redirecturl =  res.locals.redirectUrl || "/listings";
       res.redirect(redirecturl);
};

module.exports.logout=(req,res,next)=>{
    req.logout((err)=>{
        if(err){
            return next(err);
        }
        req.flash("success","You are logged out successfully!");
        return res.redirect("/listings");
    })
};