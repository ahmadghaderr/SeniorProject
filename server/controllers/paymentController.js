// controllers/paymentController.js
const Payment = require('../models/Payment');

// Log a new payment
exports.logPayment = async (req, res) => {
  try {
    const { userId, amount, type, intentId, status } = req.body;

    const payment = await Payment.create({
      userId,
      amount,
      type,
      intentId,
      status,
    });

    res.status(201).json(payment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get all payments
exports.getPayments = async (req, res) => {
  try {
    const payments = await Payment.find().sort({ createdAt: -1 });
    res.json(payments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
