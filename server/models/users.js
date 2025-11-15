const mongoose = require('mongoose');

const usersSchema = new mongoose.Schema({
    name:{
        type: String,
        required: true,
   
        minlength: 1,
        maxlength: 50
    },
    email:{
        type: String,
        required: true,
        unique: true,
        minlength: 1,
        maxlength: 50
    },
    password:{
        type: String,
        required: true,
    },
    phone:{
        type: String,
        required: true,
        minlength: 1,
        maxlength: 50
    },
    role:{
        type: String,
        required: true,
        enum: ['admin', 'buyer', 'seller'],
        default: 'buyer'
    },
    dateJoined:{
        type: Date,
        default: Date.now
    },
    isVerified:{
        type: Boolean,
        default: false
    },
    freePost:{
        type: Boolean,
        default: true
    },
    nbrOfPosts:{
        type:Number,
        default: 0
    },
    favoriteProperties:[
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Properties'
        }
    ],
})
const Users = mongoose.model('Users', usersSchema);
module.exports = Users;