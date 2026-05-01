const express = require("express");
const router = express.Router();
const Razorpay = require("razorpay");
const crypto = require("crypto");
const axios = require("axios");

// Check if Razorpay keys are available
if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
  console.error("❌ ERROR: Razorpay keys are missing in environment variables!");
  console.error("Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in your .env file");
}

// Initialize Razorpay instance with error handling
let razorpay;
try {
  razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
  });
  console.log("✅ Razorpay initialized successfully");
} catch (error) {
  console.error("❌ Failed to initialize Razorpay:", error.message);
}

/* ===============================
   CREATE RAZORPAY ORDER
================================== */
router.post("/create-order", async (req, res) => {
  try {
    // Check if Razorpay is initialized
    if (!razorpay) {
      return res.status(500).json({ 
        message: "Payment gateway not configured. Please check server configuration." 
      });
    }

    const { amount, currency = "INR" } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ 
        message: "Invalid amount" 
      });
    }

    const options = {
      amount: Math.round(amount * 100),
      currency: currency,
      receipt: `receipt_${Date.now()}`,
      payment_capture: 1
    };

    const order = await razorpay.orders.create(options);
    
    console.log("✅ Razorpay order created:", order.id);
    
    res.json({
      id: order.id,
      amount: order.amount,
      currency: order.currency
    });
  } catch (error) {
    console.error("❌ Error creating Razorpay order:", error);
    res.status(500).json({ 
      message: "Failed to create payment order",
      error: error.message 
    });
  }
});

/* ===============================
   VERIFY RAZORPAY PAYMENT
================================== */
router.post("/verify-payment", async (req, res) => {
  try {
    // Check if Razorpay is initialized
    if (!razorpay) {
      return res.status(500).json({ 
        success: false,
        message: "Payment gateway not configured. Please check server configuration." 
      });
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderPayload
    } = req.body;

    console.log("🔍 Verifying payment...");
    console.log("Order ID:", razorpay_order_id);
    console.log("Payment ID:", razorpay_payment_id);

    // Verify signature
    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (generatedSignature !== razorpay_signature) {
      console.error("❌ Invalid payment signature");
      return res.status(400).json({ 
        success: false, 
        message: "Invalid payment signature" 
      });
    }

    console.log("✅ Payment signature verified");

    // Update payment status
    orderPayload.paymentStatus = "paid";
    orderPayload.paymentDetails = {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature
    };
    
    const token = orderPayload.token;
    delete orderPayload.token;
    
    const headers = {};
    if (token) {
      headers["x-auth-token"] = token;
    }

    console.log("📦 Creating order in database...");
    
    const orderResponse = await axios.post("http://localhost:5000/api/orders", orderPayload, {
      headers: headers
    });

    if (!orderResponse.data) {
      throw new Error("Failed to create order");
    }

    const order = orderResponse.data;

    console.log("✅ Order created successfully:", order.orderNumber);

    res.json({
      success: true,
      message: "Payment verified and order created",
      order: order,
      paymentDetails: {
        razorpay_payment_id,
        razorpay_order_id
      }
    });
  } catch (error) {
    console.error("❌ Payment verification error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Payment verification failed",
      error: error.message 
    });
  }
});

/* ===============================
   HEALTH CHECK ENDPOINT
================================== */
router.get("/health", (req, res) => {
  res.json({
    status: "OK",
    razorpay_configured: !!razorpay,
    key_id_configured: !!process.env.RAZORPAY_KEY_ID,
    key_secret_configured: !!process.env.RAZORPAY_KEY_SECRET
  });
});

module.exports = router;