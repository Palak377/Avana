const Listing=require("../models/listing.js");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const map_token = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: map_token});


module.exports.index=async (req, res) => {
  const allisting = await Listing.find({});
  res.render("listings/index.ejs", { allisting });
};

module.exports.rendernewForm = (req, res) => {
  res.render("listings/new.ejs");
};

module.exports.showlisting = async (req, res) => {
  const { id } = req.params;

  const listing = await Listing.findById(id).populate({path:"reviews",populate:{path:"author"}}).populate("owner");
  
  if (!listing) {
    console.log("error");
    req.flash("error", "Listing you requested for does not exist!");
    return res.redirect("/listings"); // ✅ Stop further execution
  }
  
  res.render("listings/show.ejs", { listing })  // ✅ pass token here})
};

module.exports.createlisting=async (req, res) => {
  let response= await geocodingClient.forwardGeocode({
  query: req.body.listing.location,
  limit: 1
})
  .send()

  let url=req.file.path;
  let filename=req.file.filename;
  const newListing = new Listing(req.body.listing);
  newListing.owner=req.user._id;
  newListing.image={filename,url};
  newListing.geometry=response.body.features[0].geometry;
  let savedlisting=await newListing.save();
  console.log(savedlisting);
  req.flash("success","New Listing Created!");
  res.redirect("/listings");
};

module.exports.renderEditForm =async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    console.log("error");
    req.flash("error", "Listing you requested for does not exist!");
    return res.redirect("/listings"); // ✅ Stop further execution
  }
  let originalimageurl = listing.image.url;
  originalimageurl=originalimageurl.replace("/upload","/upload/h_300,w_250");
  res.render("listings/edit.ejs", { listing ,originalimageurl});
};

module.exports.updatelisting =async (req, res) => {
   let response= await geocodingClient.forwardGeocode({
  query: req.body.listing.location,
  limit: 1
})
  .send()
  let { id } = req.params;
  let listing= await Listing.findByIdAndUpdate(id, { ...req.body.listing });
  listing.geometry=response.body.features[0].geometry;
  let savedlisting=await listing.save();
  console.log(savedlisting);
  if(typeof(req.file) !== "undefined"){
    let url=req.file.path;
    let filename=req.file.filename;
    listing.image={filename,url};
    
    await listing.save();
  }
  req.flash("success","Listing Updated!");
  res.redirect(`/listings/${id}`);
};

module.exports.destroylisting = async (req, res) => {
  let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  console.log(deletedListing);
  req.flash("success","Listing Deleted!");
  res.redirect("/listings");
};

module.exports.searchListing = async (req, res) => {
  try {
    const query = req.query.q ? req.query.q.trim() : "";

    // Find a single listing that matches title, location, or country
    const listing = await Listing.findOne({
      $or: [
        { title: { $regex: query, $options: "i" } },
        { location: { $regex: query, $options: "i" } },
        { country: { $regex: query, $options: "i" } }
      ]
    })
      .populate({
        path: "reviews",
        populate: { path: "author" },
      })
      .populate("owner");

    if (!listing) {
      req.flash("error", "No listing found for your search!");
      return res.redirect("/listings");
    }

    // ✅ Render show.ejs inside "listings" folder
    res.render("listings/show.ejs", { listing });
  } catch (err) {
    console.error(err);
    req.flash("error", "Something went wrong!");
    res.redirect("/listings");
  }
};


module.exports.listingsByCategory = async (req, res) => {
  const { category } = req.params;

  try {
    const allisting = await Listing.find({ category });
    console.log(allisting);
    if (!allisting.length) {
      req.flash('error', `No listings found in category: ${category}`);
      return res.redirect('/listings');
    }
    res.render('listings/index', { allisting});
  } catch (err) {
    console.error(err);
    req.flash('error', 'Something went wrong!');
    res.redirect('/listings');
  }
};

