const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const auth = require('../middleware/auth');

// Get all products
router.get('/', async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});


// Create product
router.post('/', auth, async (req, res) => {
  try {
    console.log('📝 Creating product:', req.body);
    const product = new Product(req.body);
    await product.save();
    res.status(201).json(product);
  } catch (error) {
    console.error('❌ Create product error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Update product - FIXED: using returnDocument instead of new
router.put('/:id', auth, async (req, res) => {
  try {
    console.log('📝 Updating product:', req.params.id);
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { 
        returnDocument: 'after',  // This replaces 'new: true'
        runValidators: true 
      }
    );
    
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    console.error('❌ Update product error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Delete product
router.delete('/:id', auth, async (req, res) => {
  try {
    console.log('🗑️ Deleting product:', req.params.id);
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('❌ Delete product error:', error);
    res.status(500).json({ message: error.message });
  }
});


module.exports = router;