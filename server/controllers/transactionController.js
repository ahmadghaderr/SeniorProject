
const Transaction = require('../models/transaction');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
// Create an order manually (if not using Stripe)
exports.createSubscription = async (req, res) => {
  const { userId, paymentMethodId } = req.body;

  try {
    // Create a customer
    const customer = await stripe.customers.create({
      payment_method: paymentMethodId,
      email: req.body.email,
      invoice_settings: { default_payment_method: paymentMethodId },
    });

    // Create a subscription
    const subscription = await stripe.subscriptions.create({
      customer: customer.id,
      items: [{ price: process.env.STRIPE_MONTHLY_PRICE_ID }], // Monthly price ID
      expand: ['latest_invoice.payment_intent'],
    });

    // Save to your DB
    await Transaction.create({
      userId,
      amount: subscription.plan.amount / 100,
      paymentIntentId: subscription.latest_invoice.payment_intent.id,
      stripeCustomerId: customer.id,
      subscriptionId: subscription.id,
      status: 'active',
    });

    res.status(200).json({ subscription });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};


exports.getTransactions = async (req, res) => {
  try {
    const transaction = await Transaction.find().sort({ createdAt: -1 });
    res.json(transaction);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.updateTransactionStatusFromWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];  // Retrieve the signature from the request headers

  let event;

  try {
      // Verify the webhook signature and retrieve the event
      event = stripe.webhooks.constructEvent(
          req.body,  // The raw request body
          sig,        // The signature provided by Stripe
          process.env.STRIPE_WEBHOOK_SECRET  // The webhook secret from the .env file
      );

      // Handle the event based on its type
      if (event.type === 'invoice.payment_failed') {
        const subscriptionId = event.data.object.subscription;
      
        // Mark the user's subscription as inactive or failed
        await Transaction.findOneAndUpdate(
          { subscriptionId },
          { status: 'failed' }
        );
      }
      if (event.type === 'payment_intent.succeeded') {
          const paymentIntent = event.data.object;  // The PaymentIntent object
          const paymentIntentId = paymentIntent.id;
          const status = paymentIntent.status;

          // Update the transaction status in the database
          const updatedTransaction = await Transaction.findOneAndUpdate(
              { paymentIntentId },
              { status },
              { new: true }
          );

          if (!updatedTransaction) {
              return res.status(404).json({ error: 'Transaction not found' });
          }

          // Respond with success
          res.status(200).send('Webhook received and processed');
      } else {
          res.status(400).send('Event type not handled');
      }

  } catch (err) {
      console.error('Webhook verification failed:', err.message);
      res.status(400).send(`Webhook Error: ${err.message}`);
  }
};
// POST /api/transactions/mark-paid
exports.markTransactionPaid = async (req, res) => {
  try {
    const { paymentIntentId } = req.body;
    const transaction = await Transaction.findOneAndUpdate(
      { paymentIntentId },
      { status: 'active', updatedAt: new Date() },
      { new: true }
    );
    if (!transaction) return res.status(404).json({ error: 'Transaction not found' });
    res.json(transaction);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
