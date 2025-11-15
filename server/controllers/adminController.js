const user = require("../models/users")
require("dotenv").config
const jwt = require("jsonwebtoken")
const Property = require("../models/properties");
const bcrypt = require('bcrypt');
class Controller {
    getAllUsers = async (req, res) => {
        if (req.user.role !== "admin") {
            return res.status(403).json({
              message: "Access denied. Admins only.",
              success: false,
            });
          }
          
        try {
            const AllUsers = await user.find({})
            return res.status(200).json({
                message: "Users retrieved Successfully",
                success: true,
                data: AllUsers
            })
        } catch (error) {
            return res.status(500).json({
                message: `Error ${error}`,
                success: false
            })
        }
    }
    getUserById = async (req, res) => {
        const { id } = req.params;
        console.log("User ID:", id);
        console.log("Requesting User ID:", req.user._id);
        // if(id !== req.user._id && req.user.role !== "admin"){
        //     return res.status(403).json({
        //         message: "You cannot access this user",
        //         success: false
        //     })
        // }
        try {          
         
            const userById = await user.findById(id);
            if (!userById) {
                return res.status(404).json({
                    message: "User Not Found",
                    success: false
                });
            }
            return res.status(200).json({
                message: "User Retrieved Successfully",
                success: true,
                data: userById
            });
        } catch (error) {
            return res.status(500).json({
                message: `Error ${error}`,
                success: false
            });
        }
    }
    
    deleteUserById = async (req, res) => {
        if (req.user.role !== "admin") {
            return res.status(403).json({
              message: "Access denied. Admins only.",
              success: false,
            });
          }
        try {
            const { id } = req.params;
            const userToBeDeleted = await user.findByIdAndDelete(id);
            if (!userToBeDeleted) {
                return res.status(404).json({
                    message: "User Not Found",
                    success: false
                });
            }
            return res.status(200).json({
                message: "User Deleted Successfully",
                success: true
            });
        } catch (error) {
            return res.status(500).json({
                message: `Error ${error}`,
                success: false
            });
        }
    };
  
   

   updateUserInfo = async (req, res) => {
        const { id } = req.params;
    
        if (req.user.role !== "admin" && req.user._id !== id) {
            return res.status(403).json({
                message: "You cannot access this user",
                success: false
            });
        }
    
        try {
            const userToBeUpdated = await user.findById(id);
            if (!userToBeUpdated) {
                return res.status(404).json({
                    message: "User Not Found",
                    success: false
                });
            }
    
            const { name, phone, oldPassword, newPassword } = req.body;

            if (name) userToBeUpdated.name = name;
            if (phone) userToBeUpdated.phone = phone;
            if (newPassword) {
                if (!oldPassword) {
                    return res.status(400).json({
                        message: "Old password is required to set a new password",
                        success: false
                    });
                }
    
                const isMatch = await bcrypt.compare(oldPassword, userToBeUpdated.password);
                if (!isMatch) {
                    return res.status(400).json({
                        message: "Old password is incorrect",
                        success: false
                    });
                }
    
                const salt = await bcrypt.genSalt(10);
                userToBeUpdated.password = await bcrypt.hash(newPassword, salt);
            }
    
            await userToBeUpdated.save();
    
            return res.status(200).json({
                message: "User updated successfully",
                success: true
            });
    
        } catch (error) {
            return res.status(500).json({
                message: `Error: ${error.message}`,
                success: false
            });
        }
    };
    
    updatePropertyStatus = async (req, res) => {
        if (req.user.role !== "admin") {
            return res.status(403).json({
              message: "Access denied. Admins only.",
              success: false
            });
          }
          
        try {
            const { id } = req.params;
            const { approvalStatus, rejectionReason } = req.body;
    
            // Only allow accepted or rejected
            if (!["accepted", "rejected", "pending"].includes(approvalStatus)) {
                return res.status(400).json({
                    message: "Invalid status value. Allowed values: accepted, rejected",
                    success: false
                });
            }
    
            const updatedProperty = await Property.findByIdAndUpdate(
                id,
                { approvalStatus,rejectionReason },
                { new: true }
            );
    
            if (!updatedProperty) {
                return res.status(404).json({
                    message: "Property not found",
                    success: false
                });
            }
    
            return res.status(200).json({
                message: `Property status updated to '${approvalStatus}'`,
                success: true,
                data: updatedProperty
            });
    
        } catch (error) {
            return res.status(500).json({
                message: `Error: ${error.message}`,
                success: false
            });
        }
    };
}
const controller = new Controller();
module.exports = controller;