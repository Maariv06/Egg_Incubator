const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const User = require("../models/User");
const nodemailer = require("nodemailer");

// Email transporter configuration
let transporter = null;
try {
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
    console.log('⚠️ Email not configured. Password reset links will be logged to console.');
  }
} catch (error) {
  console.log('⚠️ Nodemailer not configured');
}

// ===============================
// UNIVERSAL LOGIN (User & Admin)
// ===============================
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1️⃣ Check if email & password provided
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    // 2️⃣ Find user
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // 3️⃣ Compare password (bcrypt)
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // ❌ REMOVED: if (user.role !== "admin") { ... } 
    // We want both users and admins to be able to log in here.

    // 4️⃣ Create JWT token
    // We include the role in the token so the frontend can read it
    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET || 'your_fallback_secret', // 🔐 Ensure this matches your .env
      { expiresIn: "1d" }
    );

    // 5️⃣ Send response
    // IMPORTANT: We send the user object so the frontend can save it to localStorage
    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role, // This role is used by your PrivateRoute
      },
    });

  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ===============================
// FORGOT PASSWORD - Send Reset Link
// ===============================
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    // Find user by email
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.status(404).json({ message: "No account found with this email address" });
    }

    // Generate reset token (32 bytes hex)
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = Date.now() + 3600000; // 1 hour from now

    // Save token to user document
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpiry = resetTokenExpiry;
    await user.save();

    // Create reset URL
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

    // Email content
    const emailContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Password Reset Request</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #2c3e66; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f5f5f5; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #2c3e66; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; margin: 20px 0; }
          .footer { font-size: 12px; color: #777; text-align: center; margin-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>Password Reset Request</h2>
          </div>
          <div class="content">
            <p>Hello <strong>${user.name}</strong>,</p>
            <p>We received a request to reset your password. Click the button below to create a new password:</p>
            
            <div style="text-align: center;">
              <a href="${resetUrl}" class="button">Reset Password</a>
            </div>
            
            <p>Or copy this link into your browser:</p>
            <p style="background: #eee; padding: 10px; border-radius: 5px; word-break: break-all;">${resetUrl}</p>
            
            <p><strong>⚠️ This link will expire in 1 hour.</strong></p>
            
            <hr />
            
            <p style="font-size: 12px; color: #777;">
              If you didn't request this password reset, please ignore this email. Your password will remain unchanged.
            </p>
          </div>
          <div class="footer">
            <p>PICS Technology Solutions</p>
          </div>
        </div>
      </body>
      </html>
    `;

    // Send email if transporter is configured
    let emailSent = false;
    if (transporter && process.env.EMAIL_USER) {
      try {
        await transporter.sendMail({
          from: `"PICS Technology" <${process.env.EMAIL_USER}>`,
          to: user.email,
          subject: 'Password Reset Request - PICS Technology',
          html: emailContent
        });
        emailSent = true;
        console.log(`✅ Password reset email sent to: ${user.email}`);
      } catch (emailError) {
        console.error('❌ Email send failed:', emailError.message);
      }
    } else {
      console.log('\n' + '='.repeat(60));
      console.log('📧 PASSWORD RESET LINK (Email not configured)');
      console.log('='.repeat(60));
      console.log(`To: ${user.email}`);
      console.log(`Reset Link: ${resetUrl}`);
      console.log('='.repeat(60) + '\n');
    }

    res.status(200).json({
      message: emailSent 
        ? 'Password reset link has been sent to your email address' 
        : 'Password reset link generated. Please check server console for the link.'
    });

  } catch (error) {
    console.error('Forgot Password Error:', error);
    res.status(500).json({ message: 'Server error. Please try again later.' });
  }
});

// ===============================
// RESET PASSWORD - Verify Token & Update Password
// ===============================
router.post("/reset-password/:token", async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({ message: "Password is required" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long" });
    }

    // Find user with valid reset token
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpiry: { $gt: Date.now() } // Token not expired
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired reset token. Please request a new password reset." });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Update user password and clear reset token fields
    user.password = hashedPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpiry = undefined;
    await user.save();

    console.log(`✅ Password reset successful for user: ${user.email}`);

    res.status(200).json({
      message: "Password reset successful! You can now login with your new password."
    });

  } catch (error) {
    console.error('Reset Password Error:', error);
    res.status(500).json({ message: "Server error. Please try again later." });
  }
});

// ===============================
// VERIFY RESET TOKEN (Optional - Check if token is valid)
// ===============================
router.get("/verify-reset-token/:token", async (req, res) => {
  try {
    const { token } = req.params;

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpiry: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ valid: false, message: "Invalid or expired reset token" });
    }

    res.status(200).json({ valid: true, message: "Token is valid" });

  } catch (error) {
    console.error('Verify Token Error:', error);
    res.status(500).json({ valid: false, message: "Server error" });
  }
});

module.exports = router;