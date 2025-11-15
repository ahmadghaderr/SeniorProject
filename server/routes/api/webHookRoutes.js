const express = require('express');
const router = express.Router();
const subscriptionController = require('../../controllers/subscriptionController');

router.post(
    "/webhook",
    express.raw({ type: "application/json" }),
    subscriptionController.handleWebhook
  );

  module.exports = router;
