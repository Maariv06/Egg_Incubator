const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const auth = require("../middleware/auth");

/* ===============================
   GET ALL ORDERS
================================== */
router.get("/", auth, async (req, res) => {
  try {
    console.log("📋 Fetching all orders...");
    const orders = await Order.find().sort({ createdAt: -1 });
    console.log(`✅ Found ${orders.length} orders`);
    
    if (orders.length > 0) {
      console.log("Sample order sources:", orders.slice(0, 3).map(o => ({
        orderNumber: o.orderNumber,
        orderSource: o.orderSource,
        userId: o.userId
      })));
    }
    
    res.json(orders);
  } catch (err) {
    console.error("❌ Get orders error:", err);
    res.status(500).json({ message: err.message });
  }
});

/* ===============================
   GET MY ORDERS
================================== */
router.get("/my-orders", auth, async (req, res) => {
  try {
    console.log(`🔍 Fetching orders for user: ${req.user.id}`);
    console.log(`🔍 User object from auth:`, req.user);
    
    const orders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 });
    console.log(`✅ Found ${orders.length} orders for user ${req.user.id}`);
    
    // Debug: Log all orders to see what's in the database
    const allOrders = await Order.find({});
    console.log(`📊 Total orders in database: ${allOrders.length}`);
    console.log(`📊 All orders userIds:`, allOrders.map(o => ({ orderNumber: o.orderNumber, userId: o.userId })));
    
    res.json(orders);
  } catch (err) {
    console.error("❌ Get my orders error:", err);
    res.status(500).json({ message: err.message });
  }
});

/* ===============================
   GET SINGLE ORDER
================================== */
router.get("/:id", auth, async (req, res) => {
  try {
    console.log(`🔍 Fetching order: ${req.params.id}`);
    const order = await Order.findById(req.params.id);
    if (!order) {
      console.log("❌ Order not found");
      return res.status(404).json({ message: "Order not found" });
    }
    console.log("✅ Order found:", order.orderNumber);
    res.json(order);
  } catch (err) {
    console.error("❌ Get order error:", err);
    res.status(500).json({ message: err.message });
  }
});

/* ===============================
   CREATE ORDER
================================== */
router.post("/", async (req, res) => {
  try {
    console.log("=".repeat(50));
    console.log("📦 CREATING NEW ORDER");
    console.log("=".repeat(50));
    console.log("Request body:", JSON.stringify(req.body, null, 2));
    
    // Check if there's a token in the header or in the request body
    let token = req.header('x-auth-token') || req.body.token;
    let userId = null;
    
    if (token) {
      try {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secretkey');
        userId = decoded.id || decoded.userId || decoded._id;
        console.log("✅ User authenticated with ID:", userId);
      } catch (err) {
        console.log("⚠️ Token invalid, proceeding as guest");
      }
    }
    
    // Remove token from request body if present
    if (req.body.token) {
      delete req.body.token;
    }

    if (!req.body.products || req.body.products.length === 0)
      return res.status(400).json({ message: "At least one product is required" });

    if (!req.body.billingAddress || !req.body.billingAddress.name)
      return res.status(400).json({ message: "Customer name is required" });

    if (!req.body.billingAddress || !req.body.billingAddress.phone)
      return res.status(400).json({ message: "Phone number is required" });

    const products = req.body.products.map(p => ({
      ...(p.productId && p.productId !== 'null' && p.productId !== '' ? { productId: p.productId } : {}),
      name: p.name || "Product",
      quantity: p.quantity || 1,
      price: p.price || 0,
      total: p.total || (p.price || 0) * (p.quantity || 1)
    }));

    let orderSource;
    if (req.body.orderSource) {
      orderSource = req.body.orderSource;
    } else if (userId) {
      orderSource = 'web';
    } else {
      orderSource = 'manual';
    }

    const orderData = {
      orderNumber: req.body.orderNumber || 'ORD' + Date.now(),
      userId: userId,
      products,
      billingAddress: {
        name: req.body.billingAddress.name,
        phone: req.body.billingAddress.phone,
        email: req.body.billingAddress.email || '',
        address: req.body.billingAddress.address || '',
        city: req.body.billingAddress.city || '',
        state: req.body.billingAddress.state || '',
        pincode: req.body.billingAddress.pincode || ''
      },
      paymentMethod: req.body.paymentMethod || 'Cash',
      paymentStatus: req.body.paymentStatus || 'pending',
      discount: req.body.discount || 0,
      subtotal: req.body.subtotal || 0,
      gst: req.body.gst || 0,
      grandTotal: req.body.grandTotal || 0,
      status: req.body.status || 'pending',
      orderSource,
      trackingId: req.body.trackingId || '',
      courierName: req.body.courierName || '',
      location: req.body.location || '',
      dispatchDate: req.body.dispatchDate || null,
      shippedDate: req.body.shippedDate || null,
      deliveredDate: req.body.deliveredDate || null,
      notes: req.body.notes || '',
      adminNotes: req.body.adminNotes || '',
      paymentDetails: req.body.paymentDetails || {}
    };

    console.log("📦 Final order data to save:", JSON.stringify(orderData, null, 2));

    const order = new Order(orderData);
    await order.save();
    
    console.log("✅ Order saved successfully with ID:", order._id);
    console.log("✅ User ID saved:", order.userId);
    
    res.status(201).json(order);

  } catch (err) {
    console.error("❌ CREATE ORDER ERROR:", err);
    if (err.name === 'ValidationError') {
      const errors = Object.keys(err.errors).reduce((acc, key) => {
        acc[key] = err.errors[key].message;
        return acc;
      }, {});
      return res.status(400).json({ message: "Validation failed", errors });
    }
    if (err.code === 11000) {
      return res.status(400).json({ message: "Order number already exists. Please try again." });
    }
    res.status(500).json({ message: err.message });
  }
});

/* ===============================
   UPDATE ORDER
================================== */
router.put("/:id", auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    const updateFields = [
      'status', 'paymentStatus', 'paymentMethod', 'discount',
      'trackingId', 'courierName', 'location', 'dispatchDate',
      'shippedDate', 'deliveredDate', 'notes', 'adminNotes'
    ];

    updateFields.forEach(field => {
      if (req.body[field] !== undefined) order[field] = req.body[field];
    });

    if (req.body.dispatchDate) order.dispatchDate = new Date(req.body.dispatchDate);
    if (req.body.shippedDate) order.shippedDate = new Date(req.body.shippedDate);
    if (req.body.deliveredDate) order.deliveredDate = new Date(req.body.deliveredDate);

    await order.save();
    res.json(order);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ===============================
   DELETE ORDER
================================== */
router.delete("/:id", auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    await order.deleteOne();
    res.json({ message: "Order deleted successfully" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ===============================
   GET ORDERS BY STATUS
================================== */
router.get("/status/:status", auth, async (req, res) => {
  try {
    const orders = await Order.find({ status: req.params.status }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ===============================
   GET ORDERS BY USER
================================== */
router.get("/user/:userId", auth, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ===============================
   GET ORDERS BY DATE RANGE
================================== */
router.get("/range/:start/:end", auth, async (req, res) => {
  try {
    const start = new Date(req.params.start);
    const end = new Date(req.params.end);
    end.setHours(23, 59, 59, 999);

    const orders = await Order.find({
      createdAt: { $gte: start, $lte: end }
    }).sort({ createdAt: -1 });

    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ===============================
   UPDATE TRACKING INFORMATION
================================== */
router.put("/:id/tracking", auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.trackingId = req.body.trackingId || order.trackingId;
    order.courierName = req.body.courierName || order.courierName;
    order.location = req.body.location || order.location;

    await order.save();
    res.json(order);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ===============================
   UPDATE ORDER STATUS WITH DATES
================================== */
router.put("/:id/status", auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.status = req.body.status;

    switch(req.body.status) {
      case 'shipped': order.shippedDate = new Date(); break;
      case 'delivered': order.deliveredDate = new Date(); break;
    }

    await order.save();
    res.json(order);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ===============================
   SEARCH ORDERS
================================== */
router.get("/search/:query", auth, async (req, res) => {
  try {
    const query = req.params.query;
    const orders = await Order.find({
      $or: [
        { orderNumber: { $regex: query, $options: 'i' } },
        { 'billingAddress.name': { $regex: query, $options: 'i' } },
        { 'billingAddress.phone': { $regex: query, $options: 'i' } },
        { trackingId: { $regex: query, $options: 'i' } }
      ]
    }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ===============================
   GET ORDER STATISTICS
================================== */
router.get("/stats/summary", auth, async (req, res) => {
  try {
    const stats = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: "$grandTotal" },
          pendingOrders: { $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] } },
          confirmedOrders: { $sum: { $cond: [{ $eq: ["$status", "confirmed"] }, 1, 0] } },
          shippedOrders: { $sum: { $cond: [{ $eq: ["$status", "shipped"] }, 1, 0] } },
          deliveredOrders: { $sum: { $cond: [{ $eq: ["$status", "delivered"] }, 1, 0] } },
          cancelledOrders: { $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0] } },
          manualOrders: { $sum: { $cond: [{ $eq: ["$orderSource", "manual"] }, 1, 0] } },
          webOrders: { $sum: { $cond: [{ $eq: ["$orderSource", "web"] }, 1, 0] } }
        }
      }
    ]);
    res.json(stats[0] || {});
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ===============================
   DEBUG: CHECK ORDER SOURCES
================================== */
router.get("/debug/sources", auth, async (req, res) => {
  try {
    const orders = await Order.find({}, { 
      orderNumber: 1, userId: 1, orderSource: 1, createdAt: 1 
    }).sort({ createdAt: -1 }).limit(50);
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;