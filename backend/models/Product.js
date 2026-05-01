const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  capacity: { type: String, required: true },
  type: { type: String, required: true },
  eggType: { type: String, required: true },
  power: { type: String, required: true },
  description: String,
  stock: { type: Number, default: 0 },
  gstRate: { type: Number, default: 12 },
  image: { type: String, default: '' }, // Add this field
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Product', productSchema);