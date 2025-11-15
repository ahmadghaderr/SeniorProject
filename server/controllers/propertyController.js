const Property = require('../models/properties');
const User= require('../models/users');
const Transaction = require('../models/subscription');
const Post = require('../models/properties');
const moment = require('moment');
const { reviewPropertyListing } = require('./reviewController'); 
const { checkImage } = require('./imageController');
const fs = require('fs');
const path = require('path');
class PropertyController {
  // CREATE
  createProperty = async (req, res) => {
    try {
      
      console.log("REQ.USER:", req.user);

  
      // Check if files were uploaded
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          message: 'No images uploaded. Please upload property images.',
          success: false
        });
      }
      const userId = req.user._id;
      const currentUser = await User.findById(userId);

      if (!currentUser) {
        return res.status(404).json({
          message: "User not found.",
          success: false
        });
      }
      
      if (currentUser.nbrOfPosts <= 0 && currentUser.role !== "admin" && currentUser.freePost !== true) {
        return res.status(403).json({
          message: "You have no remaining posts. Please upgrade your subscription.",
          success: false
        });
      }
      // Get file paths from uploaded files
      const imagePaths = req.files.map(file => file.path);
      const coverImagePath = req.body.coverImage;
  
      // Create a new property document
      const property = new Property({
        ...req.body,
        images: imagePaths,
        coverImage: coverImagePath || imagePaths[0],
        sellerID: req.user._id,
        approvalStatus: "pending"
      });
      const savedProperty = await property.save();
    const [imageReviewResult, descriptionReviewResult] = await Promise.all([
      checkImage(savedProperty._id),
      reviewPropertyListing(
        savedProperty.propertyName,
        savedProperty.propertyDescription,
        savedProperty.price,
        savedProperty.propertySize,
        savedProperty.city,
        savedProperty.bedrooms,
        savedProperty.bathrooms,
        savedProperty.propertyType
      )
    ]);
    console.log("Image review result:", imageReviewResult);
    console.log("Description review result:", descriptionReviewResult);
      // const { decision, reason } = await reviewPropertyListing(
      //   savedProperty.propertyName,
      //   savedProperty.propertyDescription,
      //   savedProperty.price,
      //   savedProperty.propertySize,
      //   savedProperty.city,
      //   savedProperty.bedrooms,
      //   savedProperty.bathrooms,
      //   savedProperty.propertyType,
      // );
          //  savedProperty.approvalStatus = decision === 'approve' ? 'accepted' : 'rejected';
    //   savedProperty.rejectionReason = reason;
      let combinedRejectionReason = "";
      
      if (imageReviewResult.decision === 'rejected') {
  combinedRejectionReason += `Image Rejection: ${imageReviewResult.reason}. `;
}

if (descriptionReviewResult.decision === 'reject') {
  combinedRejectionReason += `Description Rejection: ${descriptionReviewResult.reason}. `;
}
 if (imageReviewResult.decision === "accepted" && descriptionReviewResult.decision === "approve") {
      savedProperty.approvalStatus = "accepted";
      savedProperty.rejectionReason = "";
    } else {

      savedProperty.approvalStatus = "rejected";
      savedProperty.rejectionReason = combinedRejectionReason || "No specific rejection reason provided";
    }

      await savedProperty.save();
      if (currentUser.freePost === true) {
        currentUser.freePost = false;
      } else if (currentUser.role !== "admin") {
        currentUser.nbrOfPosts -= 1;
      }
      await currentUser.save();

      res.status(201).json({
        message: 'Property created successfully!',
        data: savedProperty,
        success: true
      });
  
    } catch (error) {
      res.status(500).json({
        message: `Error: ${error.message}`,
        success: false
      });
    }
  };
  
  // GET ALL
  getAllProperties = async (req, res) => {
    try {
      const properties = await Property.find().populate('sellerID', 'Name Email');
      res.status(200).json({
        message: "Properties fetched successfully",
        success: true,
        data: properties,
      });
    } catch (error) {
      res.status(500).json({
        message: `Error: ${error.message}`,
        success: false,
      });
    }
  };

  // GET SINGLE
  getPropertyById = async (req, res) => {
    try {
      const property = await Property.findById(req.params.id).populate('sellerID', 'Name Email');
      if (!property) {
        return res.status(404).json({
          message: "Property not found",
          success: false,
        });
      }
      res.status(200).json({
        message: "Property fetched successfully",
        success: true,
        data: property,
      });
    } catch (error) {
      res.status(500).json({
        message: `Error: ${error.message}`,
        success: false,
      });
    }
  };

  // UPDATE
  updateProperty = async (req, res) => {
    try {
      const property = await Property.findById(req.params.id);
  
      if (!property) {
        return res.status(404).json({
          message: "Property not found",
          success: false,
        });
      }
  
      // Check if the user is the seller or an admin
      if (property.sellerID.toString() !== req.user._id.toString() && req.user.role !== "admin") {
        return res.status(403).json({
          message: "You are not authorized to update this property",
          success: false,
        });
      }
      const updatedData = {
        ...req.body,
        approvalStatus: "pending",
      };
      const updated = await Property.findByIdAndUpdate(req.params.id, updatedData, {
        new: true,
        runValidators: true,
      });
  
      res.status(200).json({
        message: "Property updated successfully",
        success: true,
        data: updated,
      });
  
    } catch (error) {
      res.status(500).json({
        message: `Error: ${error.message}`,
        success: false,
      });
    }
  };
  
  // DELETE
 deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({
        message: "Property not found",
        success: false,
      });
    }

    if (
      property.sellerID.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        message: "You are not authorized to delete this property",
        success: false,
      });
    }

    // Gather all image paths (images + coverImage if not already included)
    let allImages = property.images || [];
    if (property.coverImage && !allImages.includes(property.coverImage)) {
      allImages.push(property.coverImage);
    }

    // Delete each image file
    allImages.forEach((imagePath) => {
      const fullPath = path.join(__dirname, '..', imagePath.replace(/\\/g, '/'));
      fs.unlink(fullPath, (err) => {
        if (err) {
          console.warn(`Failed to delete image: ${fullPath}`, err.message);
        }
      });
    });

    await Property.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Property and associated images deleted successfully",
      success: true,
    });

  } catch (error) {
    res.status(500).json({
      message: `Error: ${error.message}`,
      success: false,
    });
  }
}
  getRecommendedProperties = async (req, res) => {
    try {
      const userId = req.user._id;
  
      const userData = await User.findById(userId).lean();
      const favoriteIds = userData.favoriteProperties || [];
  
      if (favoriteIds.length === 0) {
        return res.status(200).json({
          message: "No favorites to base recommendations on",
          data: []
        });
      }
  
      const favoriteProps = await Property.find({ _id: { $in: favoriteIds } }).lean();
  
      const cities = new Set();
      const states = new Set();
      const types = new Set();
  
      favoriteProps.forEach(prop => {
        cities.add(prop.city);
        states.add(prop.state);
        types.add(prop.propertyType);
      });
  
      const cityMatches = await Property.find({
        _id: { $nin: favoriteIds },
        city: { $in: Array.from(cities) },
        propertyType: { $in: Array.from(types) },
        approvalStatus: "accepted",
      }).limit(10).lean();
  
      let recommendations = [...cityMatches];
  
      if (recommendations.length < 10) {
        const needed = 10 - recommendations.length;
  
        const stateMatches = await Property.find({
          _id: { $nin: [...favoriteIds, ...recommendations.map(r => r._id)] },
          state: { $in: Array.from(states) },
          propertyType: { $in: Array.from(types) },
          approvalStatus: "accepted",
        }).limit(needed).lean();
  
        recommendations = recommendations.concat(stateMatches);
      }
  
      return res.status(200).json({
        message: "Recommended properties fetched successfully",
        data: recommendations
      });
  
    } catch (err) {
      console.error("Recommendation error:", err);
      return res.status(500).json({ message: "Internal server error", error: err });
    }
  }
  getRecentlyAddedProperties = async (req, res) => {
    try {
      const properties = await Property.find({
        approvalStatus: "accepted",
      })
        .sort({ dateListed: -1 })
        .limit(10)
        .lean();
  
      return res.status(200).json({
        message: "Recently added properties fetched successfully",
        data: properties
      });
  
    } catch (err) {
      console.error("Error fetching recently added properties:", err);
      return res.status(500).json({ message: "Internal server error", error: err });
    }
  };
  
  };
module.exports = new PropertyController();
