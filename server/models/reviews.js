const mongoose = require('mongoose');

const reviewsSchema = new mongoose.Schema({
   propertyID:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Properties',
        required: true
    },
    userID:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Users',
        required: true
    },

    rating:{
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    comment:{
        type: String,
        required: true,
        minlength: 1,
        maxlength: 500
    },
    datePosted:{
        type: Date,
        default: Date.now
    },


})
const Users = mongoose.model('Users', usersSchema);
module.exports = Users;