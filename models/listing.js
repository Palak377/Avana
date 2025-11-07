const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js"); // make sure this is imported at the top

const listingSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: String,
  image: {
    filename: {
      type: String,
      default: "defaultimage",
    },
    url: {
      type: String,
      default: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=60",
      set: (v) =>
        v === ""
          ? "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=60"
          : v,
    },
  },
  price: {
    type: Number,
    required: true,
  },
  location: String,
  country: String,
  reviews:[
    {
      type:Schema.Types.ObjectId,
      ref:"Review",
    },
  ],
   owner:
    {
      type:Schema.Types.ObjectId,
      ref:"User",
    },
   geometry: {
    type: {
      type: String, // Don't do `{ location: { type: String } }`
      enum: ['Point'], // 'location.type' must be 'Point'
      required: true
    },
    coordinates: {
      type: [Number],
      required: true
    }
  },
  category: {
    type: String,
    enum: [
      "Trending",
      "Rooms",
      "Beachfront",
      "Cabins",
      "Mountains",
      "Views",
      "Farms",
      "Camping",
      "Castles",
      "Arctic",
      "Desert",
      "Lakefront"
    ]
  },

});



listingSchema.post("findOneAndDelete", async (listing) => {
  if (listing) {
    await Review.deleteMany({
      _id: { $in: listing.reviews }   // ✅ correct field name
    });
  }
});

const Listing=mongoose.model("Listing",listingSchema);

module.exports = Listing;