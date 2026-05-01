const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Enquiry = require('../models/Enquiry');
const User = require('../models/User');

// Email configuration (optional - will work without it)
let transporter = null;
try {
  const nodemailer = require('nodemailer');
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
    console.log('✅ Email transporter initialized');
  } else {
    console.log('⚠️ Email not configured. Reminders will be logged to console.');
  }
} catch (error) {
  console.log('⚠️ Nodemailer not installed. Install with: npm install nodemailer');
}

// @route   GET api/enquiries
router.get('/', auth, async (req, res) => {
  try {
    const enquiries = await Enquiry.find({ createdBy: req.user.id })
      .sort({ createdAt: -1 });
    res.json(enquiries);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// @route   GET api/enquiries/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id);
    
    if (!enquiry) {
      return res.status(404).json({ message: 'Enquiry not found' });
    }
    
    if (enquiry.createdBy.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    res.json(enquiry);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// @route   POST api/enquiries
router.post('/', auth, async (req, res) => {
  try {
    const {
      customerName,
      email,
      mobile,
      address,
      eggCapacity,
      enquiryDate,
      followUpDate,
      price,
      description,
      status
    } = req.body;

    if (!customerName || !email || !mobile) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const newEnquiry = new Enquiry({
      customerName,
      email,
      mobile,
      address: address || '',
      eggCapacity: eggCapacity || 0,
      enquiryDate: enquiryDate || Date.now(),
      followUpDate: followUpDate || null,
      price: price || 0,
      description: description || '',
      status: status || 'pending',
      createdBy: req.user.id
    });

    const enquiry = await newEnquiry.save();
    res.status(201).json(enquiry);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// @route   PUT api/enquiries/:id
router.put('/:id', auth, async (req, res) => {
  try {
    let enquiry = await Enquiry.findById(req.params.id);
    
    if (!enquiry) {
      return res.status(404).json({ message: 'Enquiry not found' });
    }
    
    if (enquiry.createdBy.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    const updatedEnquiry = await Enquiry.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    
    res.json(updatedEnquiry);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// @route   DELETE api/enquiries/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id);
    
    if (!enquiry) {
      return res.status(404).json({ message: 'Enquiry not found' });
    }
    
    if (enquiry.createdBy.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    await enquiry.deleteOne();
    res.json({ message: 'Enquiry removed successfully' });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// @route   POST api/enquiries/send-reminder/:id
router.post('/send-reminder/:id', auth, async (req, res) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id);
    
    if (!enquiry) {
      return res.status(404).json({ message: 'Enquiry not found' });
    }
    
    if (enquiry.createdBy.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    // Get admin user email
    const admin = await User.findById(req.user.id);
    
    if (!admin || !admin.email) {
      return res.status(400).json({ 
        message: 'Admin email not found. Please check your profile.',
        reminderLogged: true 
      });
    }
    
    // Prepare email content
    const emailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f5f5f5;">
        <div style="background: #2c3e66; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
          <h2 style="margin: 0;">📋 Follow-up Reminder</h2>
        </div>
        <div style="background: white; padding: 20px; border-radius: 0 0 10px 10px;">
          <p>Dear <strong>${admin.name || 'Admin'}</strong>,</p>
          <p>This is a reminder to follow up with customer <strong>${enquiry.customerName}</strong>.</p>
          
          <div style="background: #f0f9ff; padding: 15px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #2c3e66;">
            <h3 style="margin-top: 0; color: #2c3e66;">📞 Customer Details:</h3>
            <p><strong>👤 Name:</strong> ${enquiry.customerName}</p>
            <p><strong>📧 Email:</strong> ${enquiry.email}</p>
            <p><strong>📱 Mobile:</strong> ${enquiry.mobile}</p>
            <p><strong>📍 Address:</strong> ${enquiry.address || 'Not provided'}</p>
            <p><strong>🥚 Egg Capacity:</strong> ${enquiry.eggCapacity ? enquiry.eggCapacity.toLocaleString() + ' eggs' : 'Not specified'}</p>
            <p><strong>💰 Price:</strong> ${enquiry.price ? '₹' + enquiry.price.toLocaleString() : 'Not specified'}</p>
            ${enquiry.description ? `<p><strong>📝 Description:</strong> ${enquiry.description}</p>` : ''}
          </div>
          
          <div style="background: #fef3c7; padding: 15px; border-radius: 8px; border-left: 4px solid #f59e0b;">
            <p><strong>📅 Follow-up Date:</strong> ${enquiry.followUpDate ? new Date(enquiry.followUpDate).toLocaleDateString() : 'Not scheduled'}</p>
            <p><strong>⏰ Action Required:</strong> Please contact the customer today!</p>
          </div>
          
          <hr style="margin: 20px 0; border-color: #e2e8f0;" />
          
          <p style="color: #64748b; font-size: 12px; text-align: center;">
            This is an automated reminder from your Enquiry Management System.<br />
            PICS Technology Solutions
          </p>
        </div>
      </div>
    `;

    let emailSent = false;
    let errorMessage = null;
    
    // Try to send email if transporter is configured
    if (transporter && process.env.EMAIL_USER) {
      try {
        await transporter.sendMail({
          from: `"PICS Technology" <${process.env.EMAIL_USER}>`,
          to: admin.email,
          subject: `🔔 Follow-up Reminder: ${enquiry.customerName}`,
          html: emailContent
        });
        emailSent = true;
        console.log('✅ Email sent to:', admin.email);
      } catch (emailError) {
        errorMessage = emailError.message;
        console.error('❌ Email failed:', emailError.message);
      }
    } else {
      console.log('📧 Email content (email not configured):');
      console.log('To:', admin.email);
      console.log('Subject:', `Follow-up Reminder: ${enquiry.customerName}`);
    }
    
    // Always log the reminder in console
    console.log('\n' + '='.repeat(60));
    console.log('🔔 REMINDER TRIGGERED');
    console.log('='.repeat(60));
    console.log(`Customer: ${enquiry.customerName}`);
    console.log(`Phone: ${enquiry.mobile}`);
    console.log(`Follow-up Date: ${enquiry.followUpDate ? new Date(enquiry.followUpDate).toLocaleDateString() : 'Not scheduled'}`);
    console.log(`Admin Email: ${admin.email}`);
    console.log('='.repeat(60) + '\n');
    
    // Update reminder sent status
    enquiry.reminderSent = true;
    enquiry.reminderSentAt = new Date();
    await enquiry.save();
    
    res.json({ 
      message: emailSent ? '✅ Reminder sent successfully to your email!' : '⚠️ Reminder logged in console (email not configured). To enable emails, add EMAIL_USER and EMAIL_PASS to .env file',
      emailSent: emailSent,
      adminEmail: admin.email,
      error: errorMessage
    });
    
  } catch (error) {
    console.error('Error sending reminder:', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// @route   POST api/enquiries/check-followups
// @desc    Check and send automatic follow-up reminders
// @access  Private (can be called by cron job or manually)
router.post('/check-followups', auth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    
    const dayAfterTomorrow = new Date(tomorrow);
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);
    
    // Find enquiries with follow-up date tomorrow that haven't had reminder sent
    const enquiries = await Enquiry.find({
      followUpDate: {
        $gte: tomorrow,
        $lt: dayAfterTomorrow
      },
      reminderSent: false,
      status: { $ne: 'cancelled' }
    });
    
    console.log(`Found ${enquiries.length} enquiries with follow-up tomorrow`);
    
    const remindersSent = [];
    
    for (const enquiry of enquiries) {
      try {
        const admin = await User.findById(enquiry.createdBy);
        
        if (!admin || !admin.email) {
          console.log(`⚠️ No email for admin of enquiry ${enquiry._id}`);
          continue;
        }
        
        const emailContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f5f5f5;">
            <div style="background: #2c3e66; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0;">
              <h2 style="margin: 0;">📅 Follow-up Reminder</h2>
            </div>
            <div style="background: white; padding: 20px; border-radius: 0 0 10px 10px;">
              <p>Dear <strong>${admin.name || 'Admin'}</strong>,</p>
              <p>This is an automated reminder for a follow-up scheduled for <strong>${new Date(enquiry.followUpDate).toLocaleDateString()}</strong>.</p>
              
              <div style="background: #f0f9ff; padding: 15px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #2c3e66;">
                <h3 style="margin-top: 0; color: #2c3e66;">📞 Customer Details:</h3>
                <p><strong>👤 Name:</strong> ${enquiry.customerName}</p>
                <p><strong>📧 Email:</strong> ${enquiry.email}</p>
                <p><strong>📱 Mobile:</strong> ${enquiry.mobile}</p>
                <p><strong>🥚 Egg Capacity:</strong> ${enquiry.eggCapacity ? enquiry.eggCapacity.toLocaleString() + ' eggs' : 'Not specified'}</p>
                <p><strong>💰 Price:</strong> ${enquiry.price ? '₹' + enquiry.price.toLocaleString() : 'Not specified'}</p>
              </div>
              
              <div style="background: #dcfce7; padding: 15px; border-radius: 8px; border-left: 4px solid #10b981;">
                <p><strong>✅ Action Required:</strong> Please follow up with this customer tomorrow.</p>
              </div>
              
              <hr style="margin: 20px 0; border-color: #e2e8f0;" />
              
              <p style="color: #64748b; font-size: 12px; text-align: center;">
                This is an automated reminder from your Enquiry Management System.<br />
                PICS Technology Solutions
              </p>
            </div>
          </div>
        `;
        
        if (transporter && process.env.EMAIL_USER) {
          await transporter.sendMail({
            from: `"PICS Technology" <${process.env.EMAIL_USER}>`,
            to: admin.email,
            subject: `📅 Follow-up Reminder: ${enquiry.customerName} - Tomorrow`,
            html: emailContent
          });
          console.log(`✅ Auto-reminder sent to ${admin.email} for ${enquiry.customerName}`);
        } else {
          console.log(`📧 Would send email to ${admin.email} for ${enquiry.customerName}`);
        }
        
        // Log to console
        console.log('\n' + '='.repeat(60));
        console.log('🔔 AUTO REMINDER (Tomorrow\'s Follow-up)');
        console.log('='.repeat(60));
        console.log(`Customer: ${enquiry.customerName}`);
        console.log(`Phone: ${enquiry.mobile}`);
        console.log(`Follow-up Date: ${new Date(enquiry.followUpDate).toLocaleDateString()}`);
        console.log(`Admin Email: ${admin.email}`);
        console.log('='.repeat(60) + '\n');
        
        enquiry.reminderSent = true;
        enquiry.reminderSentAt = new Date();
        await enquiry.save();
        
        remindersSent.push({
          id: enquiry._id,
          customerName: enquiry.customerName,
          adminEmail: admin.email
        });
        
      } catch (error) {
        console.error(`Failed to process enquiry ${enquiry._id}:`, error.message);
      }
    }
    
    res.json({
      message: `Checked follow-ups. Processed ${remindersSent.length} reminders.`,
      remindersSent: remindersSent,
      totalFound: enquiries.length
    });
    
  } catch (error) {
    console.error('Error in check-followups:', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

module.exports = router;