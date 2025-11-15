// models/Payment.js
const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  type: {
    type: String, // e.g., 'Stripe', 'PayPal'
    required: true,
  },
  intentId: {
    type: String, // Stripe paymentIntent ID
    required: true,
    unique: true,
  },
  status: {
    type: String,
    enum: ['succeeded', 'failed', 'pending'],
    default: 'succeeded',
  }
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
