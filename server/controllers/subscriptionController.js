require('dotenv').config();  
const Subscription = require('../models/subscription');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const User = require('../models/users');
const jwt = require('jsonwebtoken');
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
const jwtSecret = process.env.ACCESS_TOKEN_SECRET;
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false, // true for port 465, false for 587
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});


exports.createCustomer = async (req, res) => {
  try {
    const { email, name } = req.body;

    // Create customer on Stripe
    const customer = await stripe.customers.create({
      email: email,
      name: name,
    });

    // Save customer ID to the User model for the logged-in user
    const user = await User.findByIdAndUpdate(
      req.user._id,  // Use the user ID from JWT
      { stripeCustomerId: customer.id },
      { new: true }
    );

    res.status(201).json({ customerId: customer.id, user });
  } catch (error) {
    console.error('Error creating Stripe customer:', error);
    res.status(500).json({ error: 'Failed to create customer' });
  }
};

exports.createSubscription = async (req, res) => {
  const { paymentMethodId, priceId } = req.body;

  try {
    const userId = req.user._id;

    // Check if the user already has a subscription
    let existingSubscription = await Subscription.findOne({ userId });

    let stripeCustomerId;

    if (existingSubscription) {
      stripeCustomerId = existingSubscription.stripeCustomerId;
      console.log(`Found existing subscription for user ${userId}, using existing customerId: ${stripeCustomerId}`);
    } else {
      // Create Stripe customer (only once)
      const user = await User.findById(userId);
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
        payment_method: paymentMethodId,
        invoice_settings: {
          default_payment_method: paymentMethodId,
        },
      });

      stripeCustomerId = customer.id;
      console.log(`Created new Stripe customer for user ${userId}, customerId: ${stripeCustomerId}`);
    }

    // Create Stripe subscription
    const stripeSubscription = await stripe.subscriptions.create({
      customer: stripeCustomerId,
      items: [{ price: priceId }],
      payment_settings: {
        payment_method_types: ['card'],
        save_default_payment_method: 'on_subscription',
      },
      expand: ['latest_invoice.payment_intent', 'items.data.price'],
    });

    const stripeSubItem = stripeSubscription.items.data[0];
    const planName = stripeSubItem.price.nickname || 'Unknown Plan';
    const priceAmount = (stripeSubItem.price.unit_amount || 0) / 100;
    const currency = stripeSubItem.price.currency || 'usd';

    const subscriptionData = {
      userId,
      stripeCustomerId,
      stripeSubscriptionId: stripeSubscription.id,
      priceId: stripeSubItem.price.id,
      planName,
      priceAmount,
      currency,
      paymentMethodId,
      currentPeriodEnd: new Date(stripeSubscription.current_period_end * 1000),
      status: stripeSubscription.status,
    };

    if (existingSubscription) {
      // Update the existing subscription record if the user already had one
      await Subscription.updateOne({ userId }, subscriptionData);
      console.log(`Updated subscription for user ${userId}`);
    } else {
      // Create a new subscription record if it's a new subscription
      await Subscription.create(subscriptionData);
      console.log(`Created new subscription for user ${userId}`);
    }

    // Return the response with the subscription details
    res.status(200).json({
      message: 'Subscription created and saved successfully',
      subscription: subscriptionData,
    });
  } catch (err) {
    console.error('Subscription creation error:', err);
    res.status(400).json({ error: { message: err.message } });
  }
};


exports.cancelSubscription = async (req, res) => {
  try {
    // Find subscription using the logged-in user's ID
    const sub = await Subscription.findOne({ userId: req.user._id });

    if (!sub) return res.status(404).json({ error: 'Subscription not found' });

    // Cancel subscription in Stripe
    await stripe.subscriptions.del(sub.stripeSubscriptionId);

    // Update subscription status in MongoDB
    sub.status = 'canceled';
    await sub.save();

    res.json({ message: 'Subscription canceled' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getUserSubscription = async (req, res) => {
  try {
    // Find subscription for the logged-in user
    const subscription = await Subscription.findOne({ userId: req.user._id });

    if (!subscription) {
      return res.status(404).json({ error: 'Subscription not found' });
    }

    res.json(subscription);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.setDefaultPaymentMethod = async (req, res) => {
  try {
    const { paymentMethodId } = req.body;  // Payment method passed from frontend

    // Update default payment method for the logged-in user's Stripe account
    const updatedCustomer = await stripe.customers.update(req.user.stripeCustomerId, {
      invoice_settings: {
        default_payment_method: paymentMethodId,
      },
    });

    res.status(200).json({ success: true, customer: updatedCustomer });
  } catch (error) {
    console.error('Error setting default payment method:', error);
    res.status(500).json({ error: 'Failed to set default payment method' });
  }
};
exports.createCheckoutSession = async (req, res) => {
  try {
    const { priceId, successUrl, cancelUrl } = req.body;  // Receive priceId and URLs from frontend

    // Get the token from Authorization header
    const token = req.headers.authorization.split(' ')[1]; // Extract token from "Bearer token"
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    // Verify the token and extract userId (assuming the token contains the userId)
    let decoded;
    try {
      decoded = jwt.verify(token, jwtSecret); // Replace 'your-jwt-secret' with your actual JWT secret
    } catch (error) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    const userId = decoded._id;  // Assuming your token contains a 'userId'

    // Find the user based on the userId
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if the user already has a Stripe customer ID, and create one if not
    let stripeCustomerId = user.stripeCustomerId;
    if (!stripeCustomerId) {
      const stripeCustomer = await stripe.customers.create({
        email: user.email, // Use the user's email to create a Stripe customer
        name: user.name,
      });
      
      // Save the Stripe customer ID to the user model
      stripeCustomerId = stripeCustomer.id;
      user.stripeCustomerId = stripeCustomerId;
      await user.save();
    }

    // Create a new Stripe Checkout session
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,  // Price ID for the product/plan
          quantity: 1,      // Set quantity if needed
        },
      ],
      customer: stripeCustomerId,  // Associate the Stripe customer ID
      success_url: successUrl,  // Redirect URL after successful payment
      cancel_url: cancelUrl,    // Redirect URL if the user cancels the payment
    });
    
    // Send the session ID to the frontend to complete the checkout process
    res.json({ sessionId: session.id });
  } catch (error) {
    console.error('Error creating checkout session:', error);

    // Return a detailed error message for debugging purposes
    if (error.type === 'StripeCardError') {
      return res.status(400).json({ error: 'Card error occurred' });
    } else {
      return res.status(500).json({ error: 'Internal server error' });
    }
  }
};


exports.handleWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];

  let event;

  try {
    // Verify the webhook signature
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);

    switch (event.type) {
      case 'checkout.session.completed':{
        const session = event.data.object;
        // Handle checkout session completion (already discussed above)
        const user = await User.findOne({ email: session.customer_details?.email });

        if (!user) {
          console.error('User not found for email:', session.customer_details?.email);
          return res.status(404).send('User not found');
        }
        if (!session.subscription) {
          console.error('Session does not include a subscription ID');
          return res.status(400).send('No subscription found in session');
        }
        
      const stripeSubscription = await stripe.subscriptions.retrieve(session.subscription, {
  expand: ['items.data.price']
});
        const subscriptionItem = stripeSubscription.items?.data?.[0];
        const priceId = subscriptionItem?.price?.id;
        const paymentMethodId = stripeSubscription.default_payment_method;

        let currentPeriodEnd = subscriptionItem?.current_period_end;;

        if (typeof currentPeriodEnd === 'number') {
          currentPeriodEnd = new Date(currentPeriodEnd * 1000);
        } else {
          return res.status(400).send('Invalid currentPeriodEnd');
        }
        
        const postLimits = {
          "price_1RM3ymIoOh77DU0Goo1vzpl5": 1,
          "price_1RM3zZIoOh77DU0GXA4c72jJ": 2,
          "price_1RM40MIoOh77DU0GOCQn8my4": 5,
        };
        const postLimit = postLimits[priceId] || 0;
        user.nbrOfPosts = (user.nbrOfPosts || 0) + postLimit;
        await user.save();

        console.log(`Updated user's post quota: ${user.nbrOfPosts}`);
     

        const existingSubscription = await Subscription.findOne({ userId: user._id });
        if (!existingSubscription) {
          const subscription = new Subscription({
            userId: user._id,
            stripeCustomerId: session.customer,
            stripeSubscriptionId: session.subscription,
            priceId,
           planName: subscriptionItem?.price?.nickname || 'Unknown Plan',
          priceAmount: (subscriptionItem?.price?.unit_amount || 0) / 100,
          currency: subscriptionItem?.price?.currency || 'usd',
            paymentMethodId,
            currentPeriodEnd,
            status: 'active',
          });
     
        await subscription.save();
        console.log('Subscription saved for user:', user._id);
       
      }
      break;
    }
  case 'invoice.payment_succeeded': {
  const invoice = event.data.object;
  const customerId = invoice.customer;
  const subscriptionIdFromInvoice = invoice.subscription;
  const receiptUrl = invoice.hosted_invoice_url || invoice.invoice_pdf;

  console.log('Invoice payment succeeded for customer:', customerId);

  let subscription = await Subscription.findOne({ stripeCustomerId: customerId });
  let user;

  if (!subscription) {
    console.warn('No subscription found for Stripe customer:', customerId);

    // Try to fetch customer and find user by email
    const customer = await stripe.customers.retrieve(customerId);
    const customerEmail = customer?.email;

    if (!customerEmail) {
      console.error('No email found on customer object');
      return;
    }

    user = await User.findOne({ email: customerEmail });
    if (!user) {
      console.error('No user found for email:', customerEmail);
      return;
    }

    // Try to find user's subscription
    subscription = await Subscription.findOne({ userId: user._id });
    if (subscription) {
      if (subscription.stripeCustomerId !== customerId) {
        subscription.stripeCustomerId = customerId;
        await subscription.save();
        console.log('Updated stripeCustomerId on existing subscription');
      }
    } else {
      console.warn('No subscription found for user:', user._id);
      // Optionally create a new subscription document here
    }
  } else {
    // Subscription was found by stripeCustomerId
    user = await User.findById(subscription.userId);
    if (!user) {
      console.warn('No user found for subscription:', subscription._id);
      return;
    }
  }

  // Backfill plan info if needed and invoice.subscription is present
  if (subscription && (!subscription.priceId || !subscription.planName || !subscription.priceAmount)) {
    if (subscriptionIdFromInvoice) {
      try {
        const stripeSubscription = await stripe.subscriptions.retrieve(subscriptionIdFromInvoice, {
          expand: ['items.data.price']
        });

        const subscriptionItem = stripeSubscription.items.data[0];
        if (subscriptionItem?.price) {
          const price = subscriptionItem.price;

          subscription.priceId = price.id;
          subscription.planName = price.nickname || 'Unnamed Plan';
          subscription.priceAmount = (price.unit_amount || 0) / 100;
          await subscription.save();

          console.log('Backfilled subscription with Stripe price data');
        } else {
          console.warn('No price info found in Stripe subscription');
        }
      } catch (err) {
        console.error('Failed to fetch Stripe subscription details:', err);
      }
    } else {
      console.warn('No subscription ID on invoice to fetch Stripe data');
    }
  }

  // Send payment receipt email
  if (user?.email && receiptUrl) {
    await transporter.sendMail({
      from: 'ahmadghader62@gmail.com',
      to: user.email,
      subject: 'Your Subscription Payment Receipt',
      html: `<p>Thank you for your payment.</p><p><a href="${receiptUrl}">View your receipt</a></p>`,
    });
    console.log(`Receipt sent to ${user.email}`);
  }

  // const postLimits = {
  //   "price_abc123": 3,
  //   "price_def456": 10,
  //   "price_1RM40MIoOh77DU0GOCQn8my4": 5,
  // };

  // const postLimit = postLimits[subscription?.priceId] || 0;
  // console.log('Post limit:', postLimit);

  // user.nbrOfPosts = (user.nbrOfPosts || 0) + postLimit;
  // await user.save();

  // console.log(`Updated user's post quota: ${user.nbrOfPosts}`);

  break;
}
 
    case 'payment_method.attached': {
      // Handle payment method attached event
      break;
    }
    case 'customer.created': {
      // Handle customer created event
      break;
    }
    case 'customer.updated': {
      // Handle customer updated event
      break;
    }
    case 'customer.subscription.created': {
      // Handle subscription created event
      break;
    }
    case 'invoice.created': {
      // Handle invoice created event
      break;
    }
    case 'invoice.finalized': {
      // Handle invoice finalized event
      break;
    }
    case 'invoice.paid': {
      // Handle invoice paid event
      break;
    }

      default:
        console.log('Event type not handled:', event.type);
        break;
    }

    // Respond with a 200 to acknowledge receipt of the event
    res.status(200).send('Event received');
  } catch (err) {
    console.error('Error verifying webhook signature:', err);
    res.status(400).send(`Webhook Error: ${err.message}`);
  }
};