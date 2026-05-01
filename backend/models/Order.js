const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    required: true,
    unique: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: false
  },
  products: [
    {
      productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: false
      },
      name: {
        type: String,
        required: true
      },
      quantity: {
        type: Number,
        required: true,
        min: 1
      },
      price: {
        type: Number,
        required: true,
        min: 0
      },
      total: {
        type: Number,
        required: true,
        min: 0
      }
    }
  ],
  subtotal: {
    type: Number,
    required: true,
    min: 0
  },
  gst: {
    type: Number,
    default: 0,
    min: 0
  },
  discount: {
    type: Number,
    default: 0,
    min: 0
  },
  grandTotal: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ["pending", "confirmed", "shipped", "delivered", "cancelled"],
    default: "pending"
  },
  paymentMethod: {
    type: String,
    enum: ["Cash", "Razorpay"],
    default: "Cash"
  },
  paymentStatus: {
    type: String,
    enum: ["pending", "paid", "failed"],
    default: "pending"
  },
  billingAddress: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, default: '' },
    address: { type: String, required: true },
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    pincode: { type: String, default: '' }
  },
  // Payment Details for Razorpay
  paymentDetails: {
    razorpay_payment_id: { type: String, default: '' },
    razorpay_order_id: { type: String, default: '' },
    razorpay_signature: { type: String, default: '' }
  },
  // Shipping Details
  trackingId: {
    type: String,
    default: ''
  },
  courierName: {
    type: String,
    default: ''
  },
  location: {
    type: String,
    default: ''
  },
  dispatchDate: {
    type: Date,
    default: null
  },
  shippedDate: {
    type: Date,
    default: null
  },
  deliveredDate: {
    type: Date,
    default: null
  },
  // Order Source
  orderSource: {
    type: String,
    enum: ["manual", "web"],
    default: "manual"
  },
  // Notes
  notes: {
    type: String,
    default: ''
  },
  // Admin Notes
  adminNotes: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Add indexes for better search performance
orderSchema.index({ orderNumber: 'text', 'billingAddress.name': 'text', 'billingAddress.phone': 'text', trackingId: 'text' });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ status: 1 });
orderSchema.index({ orderSource: 1 });
orderSchema.index({ paymentStatus: 1 });

module.exports = mongoose.model("Order", orderSchema);