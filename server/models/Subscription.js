const mongoose = require('mongoose');


const subscriptionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'users',
    required: true,
    unique: true
  },
  stripeCustomerId: {
    type: String,
    required: true
  },
  stripeSubscriptionId: {
    type: String,
    required: true
  },
  priceId: {
    type: String,
    required: true
  },
  planName: {
    type: String,
    default: 'Unknown Plan'
  },
  priceAmount: {
    type: Number, // e.g. 9.99
    default: 0
  },
  currency: {
    type: String,
    default: 'usd'
  },
  paymentMethodId: {
    type: String,
    required: true
  },
  currentPeriodEnd: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'past_due', 'canceled', 'incomplete'],
    required: true,
    default: 'active'
  },
}, {
  timestamps: true
});

const Subscription = mongoose.model('Subscription', subscriptionSchema);

module.exports = Subscription;
