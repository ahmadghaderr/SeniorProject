// routes/orderRoutes.js
const express = require('express');
const router = express.Router();
const transactionController = require('../../controllers/transactionController');

router.post('/', transactionController.createSubscription);
router.get('/', transactionController.getTransactions);
router.get('/', transactionController.markTransactionPaid );
router.post('/webhook', transactionController.updateTransactionStatusFromWebhook);

module.exports = router;
