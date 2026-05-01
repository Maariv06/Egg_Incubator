const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Quotation = require('../models/Quotation');

// @route   GET api/quotations
// @desc    Get all quotations
// @access  Private (Admin only)
router.get('/', auth, async (req, res) => {
  try {
    const quotations = await Quotation.find()
      .sort({ createdAt: -1 })
      .populate('createdBy', 'name email');
    res.json(quotations);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server Error' });
  }
});

// @route   GET api/quotations/:id
// @desc    Get single quotation
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const quotation = await Quotation.findById(req.params.id)
      .populate('createdBy', 'name email');
    
    if (!quotation) {
      return res.status(404).json({ msg: 'Quotation not found' });
    }
    
    res.json(quotation);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Quotation not found' });
    }
    res.status(500).json({ error: 'Server Error' });
  }
});

// @route   POST api/quotations
// @desc    Create a new quotation
// @access  Private (Admin only)
// Update the POST route
// @route   POST api/quotations
// @desc    Create a new quotation
router.post('/', auth, async (req, res) => {
  try {
    console.log("Incoming data:", req.body);

    const {
      toName,
      subject,
      date,
      projectOverview,
      technicalFeatures,
      controlSystem,
      reliabilityChecks,
      estimationItems,
      totalAmount,
      scopeOfWork,
      minSpaceRequired,
      recommendedSpace,
      ventilationPower,
      layoutDescription,
      layoutImage,
      termsAndConditions,
      status,
      deliveryTime,
      warranty,
      validityNote,
      paymentTerms,
      bankDetails,
      showStampAndSeal
    } = req.body;

    if (!toName || !subject || !date || !projectOverview) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const newQuotation = new Quotation({
      toName,
      subject,
      date,
      projectOverview,
      technicalFeatures: technicalFeatures || [],
      controlSystem: controlSystem || [],
      reliabilityChecks: reliabilityChecks || [],
      estimationItems: estimationItems || [],
      totalAmount: totalAmount || 0,
      scopeOfWork: scopeOfWork || [],
      minSpaceRequired: minSpaceRequired || '',
      recommendedSpace: recommendedSpace || '',
      ventilationPower: ventilationPower || '',
      layoutDescription: layoutDescription || '',
      layoutImage: layoutImage || '',
      termsAndConditions: termsAndConditions || [],
      status: status || 'Draft',
      deliveryTime: deliveryTime || '60-90 Days',
      warranty: warranty || '1 Year',
      validityNote: validityNote || 'This quotation is valid for 20 days only.',
      paymentTerms: paymentTerms || ['50% Advance (Order Confirmation)', '40% Before Dispatch', '10% After Installation'],
      bankDetails: bankDetails || null,
      showStampAndSeal: showStampAndSeal || false,
      createdBy: req.user.id
    });

    const quotation = await newQuotation.save();
    res.json(quotation);
  } catch (err) {
    console.error("ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

// @route   PUT api/quotations/:id
// @desc    Update quotation
router.put('/:id', auth, async (req, res) => {
  try {
    let quotation = await Quotation.findById(req.params.id);
    
    if (!quotation) {
      return res.status(404).json({ msg: 'Quotation not found' });
    }
    
    // Update fields
    const updates = req.body;
    const allowedUpdates = [
      'toName', 'subject', 'date', 'projectOverview', 'technicalFeatures',
      'controlSystem', 'reliabilityChecks', 'estimationItems', 'totalAmount',
      'scopeOfWork', 'minSpaceRequired', 'recommendedSpace', 'ventilationPower',
      'layoutDescription', 'layoutImage', 'termsAndConditions', 'status',
      'deliveryTime', 'warranty', 'validityNote', 'paymentTerms', 'bankDetails', 'showStampAndSeal'
    ];
    
    allowedUpdates.forEach(key => {
      if (updates[key] !== undefined) {
        quotation[key] = updates[key];
      }
    });
    
    quotation.updatedAt = Date.now();
    await quotation.save();
    
    res.json(quotation);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// @route   DELETE api/quotations/:id
// @desc    Delete quotation
// @access  Private (Admin only)
router.delete('/:id', auth, async (req, res) => {
  try {
    const quotation = await Quotation.findById(req.params.id);
    
    if (!quotation) {
      return res.status(404).json({ msg: 'Quotation not found' });
    }
    
    await quotation.deleteOne();
    res.json({ msg: 'Quotation removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server Error' });
  }
});

// @route   POST api/quotations/:id/convert-to-order
// @desc    Convert quotation to order
// @access  Private (Admin only)
router.post('/:id/convert-to-order', auth, async (req, res) => {
  try {
    const quotation = await Quotation.findById(req.params.id);
    
    if (!quotation) {
      return res.status(404).json({ msg: 'Quotation not found' });
    }
    
    quotation.status = 'Converted to Order';
    await quotation.save();
    
    res.json({ msg: 'Quotation converted to order', quotation });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server Error' });
  }
});


module.exports = router;