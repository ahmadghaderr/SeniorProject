const mongoose = require("mongoose");

const propertiesSchema = new mongoose.Schema({
  propertyName: {
    type: String,
    required: true,
    minlength: 1,
    maxlength: 50,
  },
  propertyType: {
    type: String,
    required: true,
    enum: ["house", "apartment", "land"],
    default: "house",
  },
  propertyDescription: {
    type: String,
    required: true,
    minlength: 1,
    maxlength: 500,
  },
  propertySize: {
    type: Number,
    required: true,
    min: 0,
  },
  bedrooms: {
    type: Number,
    // required: true,
    min: 0,
  },
  bathrooms: {
    type: Number,
    // required: true,
    min: 0,
  },
  garage: {
    type: Boolean,
    default: false,
  },

  address: {
    type: String,
    required: true,
    minlength: 1,
    maxlength: 100,
  },
  city: {
    type: String,
    required: true,
  },
  state: {
    type: String,
    required: true,
  },
  zipCode: {
    type: String,
    // required: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  images: {
    type: [String],
    required: true,
  },
  coverImage: {
    type: String,
    required: false, // Optional
  },
  dateListed: {
    type: Date,
    default: Date.now,
  },
  status: {
    type: String,
    enum: ["available", "sold", "pending"],
    required: true,
    default: "available",
  },
  approvalStatus: {
    type: String,
    enum: ["accepted", "rejected", "pending"],
    default: "pending",
  },
  rejectionReason: {
    type: String,
    default: '',
  },
  isPublished: {
    type: Boolean,
    default: true,
  },
unpublishedReason: {
  type: String,
  enum: ['unpaid', 'trial_ended', 'rejected', 'manual','expired'],
  default: null
}
,
  tourLink: {
    type: String,
    required: false,
    minlength: 1,
    maxlength: 500,
  },
  sellerID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Users",
    required: true,
  },
});
const Properties = mongoose.model("Properties", propertiesSchema);
module.exports = Properties;
