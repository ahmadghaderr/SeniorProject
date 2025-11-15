// routes/paymentRoutes.js
const express = require('express');
const router = express.Router();
const paymentController = require('../../controllers/paymentController');

router.post('/', paymentController.logPayment);
router.get('/', paymentController.getPayments);

module.exports = router;
