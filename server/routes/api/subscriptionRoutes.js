const express = require('express');
const router = express.Router();
const subscriptionController = require('../../controllers/subscriptionController');
const verifyJWT = require('../../middleware/verifyJWT');

router.post('/create-customer', verifyJWT, subscriptionController.createCustomer);
router.post('/create-subscription',verifyJWT, subscriptionController.createSubscription);
router.post('/cancel-subscription',verifyJWT, subscriptionController.cancelSubscription);
router.get('/user-subscription/:userId',verifyJWT, subscriptionController.getUserSubscription);
router.post('/set-default-payment-method',verifyJWT, subscriptionController.setDefaultPaymentMethod);
router.post('/create-checkout-session',verifyJWT, subscriptionController.createCheckoutSession);
router.post(
    "/webhook",
    express.raw({ type: "application/json" }),
    subscriptionController.handleWebhook
  );

module.exports = router;
