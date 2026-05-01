const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Add this import at the top




dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MongoDB connection
mongoose.connect('mongodb://127.0.0.1:27017/incubator_db')
.then(() => console.log('✅ MongoDB connected'))
.catch(err => console.log(err));

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const billingRoutes = require('./routes/billing');
const uploadRoutes = require('./routes/upload');
const razorpayRoutes = require("./routes/razorpay");



// Add this after your routes
const cron = require('node-cron');

// Run every day at 9:00 AM
cron.schedule('0 9 * * *', async () => {
  console.log('Running follow-up reminder check...');
  try {
    const response = await axios.post('http://localhost:5000/api/enquiries/check-followups', {}, {
      headers: { 'x-auth-token': 'your-admin-token' }
    });
    console.log(response.data.message);
  } catch (error) {
    console.error('Cron job failed:', error.message);
  }
});
 

// Add this with your other route declarations
// app.use('/api/specific-orders', specificOrdersRouter);

// Add this line with your other routes
app.use('/api/quotations', require('./routes/quotations'));

// Add this with your other routes
app.use('/api/enquiries', require('./routes/enquiries'));

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/upload', uploadRoutes);
// Add this after your other route declarations
app.use("/api/razorpay", razorpayRoutes);

// Server start
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});