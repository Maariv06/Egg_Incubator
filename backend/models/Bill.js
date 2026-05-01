const mongoose = require("mongoose");

const billSchema = new mongoose.Schema({
  billNumber: {
    type: String,
    required: true,
    unique: true
  },
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Order"
  },
  customerDetails: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    state: String,
    stateCode: String
  },
  products: [{
    name: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true }
  }],
  subtotal: { type: Number, required: true },
  gst: { type: Number, default: 12 },
  gstAmount: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  grandTotal: { type: Number, required: true }
}, {
  timestamps: true
});

module.exports = mongoose.model("Bill", billSchema);