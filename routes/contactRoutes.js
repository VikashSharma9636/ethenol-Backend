const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const Inquiry = require('../models/Inquiry');

// Route: POST /api/contact
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    // Validation
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields (Name, Email, Subject, Message).' });
    }

    // Save to Database
    const newInquiry = new Inquiry({ name, email, phone, subject, message });
    await newInquiry.save();

    // Send Email Notification (Fail-safe)
    try {
      // Check if SMTP is configured
      if (process.env.SMTP_USER && process.env.SMTP_USER !== 'your_smtp_username') {
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: parseInt(process.env.SMTP_PORT) || 2525,
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
          }
        });

        // Email to Admin
        const mailOptionsAdmin = {
          from: `"Glensky Spirits Website" <${process.env.SMTP_USER}>`,
          to: process.env.RECEIVER_EMAIL || 'info@glenskyspirits.com',
          subject: `New Business Inquiry: ${subject}`,
          html: `
            <h2>New Business Inquiry Received</h2>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Phone:</strong> ${phone || 'N/A'}</p>
            <p><strong>Subject:</strong> ${subject}</p>
            <p><strong>Message:</strong></p>
            <p>${message.replace(/\n/g, '<br>')}</p>
          `
        };

        await transporter.sendMail(mailOptionsAdmin);
        console.log(`Notification email sent to admin for inquiry: ${newInquiry._id}`);
      } else {
        console.log('SMTP credentials not configured. Skipping email notification.');
      }
    } catch (mailError) {
      // Just log the error, don't crash or block success response
      console.error('Failed to send email notification:', mailError.message);
    }

    return res.status(201).json({
      success: true,
      message: 'Inquiry submitted successfully.',
      data: newInquiry
    });
  } catch (error) {
    console.error('Inquiry Submission Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error. Please try again later.' });
  }
});

module.exports = router;
