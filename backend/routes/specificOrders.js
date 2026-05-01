const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const SpecificOrder = require('../models/SpecificOrder');

// @route   GET api/specific-orders
// @desc    Get all specific orders
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    console.log('Fetching orders for user:', req.user.id);
    const orders = await SpecificOrder.find({ createdBy: req.user.id })
      .sort({ createdAt: -1 });
    console.log(`Found ${orders.length} orders`);
    res.json(orders);
  } catch (error) {
    console.error('Error in GET /api/specific-orders:', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// @route   POST api/specific-orders
// @desc    Create a specific order
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    console.log('Creating order for user:', req.user.id);
    console.log('Request body:', req.body);
    
    const {
      customerName,
      email,
      mobile,
      address,
      eggCapacity,
      date,
      followUpDate,
      price,
      description,
      status
    } = req.body;

    // Validation
    if (!customerName || !email || !mobile) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const newOrder = new SpecificOrder({
      customerName,
      email,
      mobile,
      address: address || '',
      eggCapacity: eggCapacity || 0,
      date: date || Date.now(),
      followUpDate: followUpDate || null,
      price: price || 0,
      description: description || '',
      status: status || 'pending',
      createdBy: req.user.id
    });

    const order = await newOrder.save();
    console.log('Order created successfully:', order._id);
    res.status(201).json(order);
  } catch (error) {
    console.error('Error in POST /api/specific-orders:', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// @route   PUT api/specific-orders/:id
// @desc    Update a specific order
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    console.log('Updating order:', req.params.id);
    
    let order = await SpecificOrder.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    // Check user
    if (order.createdBy.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    const updatedOrder = await SpecificOrder.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    
    console.log('Order updated successfully');
    res.json(updatedOrder);
  } catch (error) {
    console.error('Error in PUT /api/specific-orders:', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// @route   DELETE api/specific-orders/:id
// @desc    Delete a specific order
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    console.log('Deleting order:', req.params.id);
    
    const order = await SpecificOrder.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    // Check user
    if (order.createdBy.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    await order.deleteOne();
    console.log('Order deleted successfully');
    res.json({ message: 'Order removed successfully' });
  } catch (error) {
    console.error('Error in DELETE /api/specific-orders:', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

module.exports = router;