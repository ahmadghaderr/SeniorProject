const express = require('express');
const router = express.Router();
const propertyController = require('../../controllers/propertyController');
const reviewController= require('../../controllers/reviewController');
const multer = require('multer');
const path = require('path');
const upload = require('../../middleware/upload');
const verifyJWT = require("../../middleware/verifyJWT");


router.post('/', verifyJWT, upload, propertyController.createProperty);
router.get('/', propertyController.getAllProperties);

router.get('/recommended', verifyJWT, propertyController.getRecommendedProperties);
router.get('/recent', propertyController.getRecentlyAddedProperties);

router.post('/review-property/:id', reviewController.reviewProperty);

router.get('/:id', propertyController.getPropertyById);
router.put('/:id', verifyJWT, propertyController.updateProperty);
router.delete('/:id', verifyJWT, propertyController.deleteProperty);


module.exports = router;
