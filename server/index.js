const express = require("express");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
require('dotenv').config();
require('./cron/subscriptionChecker'); // Include your cron job
const userRoutes = require("./routes/api/userRoutes");
const propertyRoutes = require('./routes/api/propertyRoutes');
const adminRoutes = require('./routes/api/adminRoutes');
const paymentRoutes = require('./routes/api/paymentRoutes');
const transactionRoutes = require('./routes/api/transactionRoutes');
const subscriptionRoutes = require('./routes/api/subscriptionRoutes');
const webhookRoutes = require('./routes/api/webHookRoutes');
const app = express();
const PORT = 3000;

// MongoDB Connection
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("Connected to MongoDB!"))
  .catch((err) => console.error("Error connecting to MongoDB!", err));

// Stripe Webhooks (must be raw body parser)
app.use('/hooks', express.raw({ type: 'application/json' }), webhookRoutes);

// Body Parsers
app.use(express.json({ extended: true }));
app.use(express.urlencoded({ extended: false }));

// CORS Settings
// app.use(cors({
//   origin: 'http://127.0.0.1:5500',
//   methods: ['GET', 'POST'],
//   allowedHeaders: ['Content-Type', 'Authorization']
// }));
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, PATCH");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
  next();
});

// Cookie Parser
app.use(cookieParser());

// Static File Serving (e.g. images)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use(userRoutes);
app.use('/properties', propertyRoutes);
app.use('/admin', adminRoutes);
app.use('/payments', paymentRoutes);
app.use('/transactions', transactionRoutes);
app.use('/subscriptions', subscriptionRoutes);

// Start the Server
const startApp = async () => {
  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  }).on("error", (err) => {
    console.log(`Error while starting application: ${err} ...`);
  });
};

startApp();
