const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Inquiry = require('../models/Inquiry');
const Application = require('../models/Application');
const { protect } = require('../middleware/auth');

// Generate JWT Helper
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'glensky_spirits_super_secret_session_token_key_98765', {
    expiresIn: '30d',
  });
};

// Route: POST /api/admin/login
// Description: Authenticate admin and return token
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const admin = await Admin.findOne({ email });

    if (admin && (await admin.matchPassword(password))) {
      return res.status(200).json({
        success: true,
        token: generateToken(admin._id),
        admin: {
          id: admin._id,
          email: admin.email
        }
      });
    } else {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error('Login Route Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error during login' });
  }
});

// Route: GET /api/admin/inquiries
// Description: Get all contact inquiries (Protected)
router.get('/inquiries', protect, async (req, res) => {
  try {
    const inquiries = await Inquiry.find().sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: inquiries.length, data: inquiries });
  } catch (error) {
    console.error('Fetch Inquiries Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error fetching inquiries' });
  }
});

// Route: GET /api/admin/applications
// Description: Get all careers applications (Protected)
router.get('/applications', protect, async (req, res) => {
  try {
    const applications = await Application.find().sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: applications.length, data: applications });
  } catch (error) {
    console.error('Fetch Applications Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error fetching job applications' });
  }
});

const bcrypt = require('bcryptjs');

// Route: PUT /api/admin/change-password
// Description: Change admin password (Protected)
router.put('/change-password', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Please provide current and new passwords' });
    }

    const admin = await Admin.findById(req.admin._id);
    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin account not found' });
    }

    // Verify current password
    const isMatch = await admin.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }

    // Hash the new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    admin.password = hashedPassword;
    await admin.save();

    return res.status(200).json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change Password Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error changing password' });
  }
});

module.exports = router;
