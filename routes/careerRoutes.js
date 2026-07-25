const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const fs = require('fs');
const Job = require('../models/Job');
const Application = require('../models/Application');
const upload = require('../middleware/upload');
const { protect } = require('../middleware/auth');

// Route: GET /api/careers/jobs
// Fetch all active jobs
router.get('/jobs', async (req, res) => {
  try {
    const jobs = await Job.find({ isActive: true }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: jobs.length, data: jobs });
  } catch (error) {
    console.error('Fetch Jobs Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error fetching jobs.' });
  }
});

// Route: POST /api/careers/jobs
// Create a new job opening (Admin protected)
router.post('/jobs', protect, async (req, res) => {
  try {
    const { title, department, location, type, description, requirements } = req.body;

    if (!title || !department || !location) {
      return res.status(400).json({ success: false, message: 'Please provide Title, Department and Location.' });
    }

    const newJob = new Job({
      title,
      department,
      location,
      type,
      description,
      requirements: Array.isArray(requirements) ? requirements : (requirements ? [requirements] : [])
    });

    await newJob.save();
    return res.status(201).json({ success: true, data: newJob });
  } catch (error) {
    console.error('Create Job Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error creating job opening.' });
  }
});

// Route: DELETE /api/careers/jobs/:id
// Delete a job opening (Admin protected)
router.delete('/jobs/:id', protect, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job opening not found' });
    }
    await job.deleteOne();
    return res.status(200).json({ success: true, message: 'Job opening removed successfully' });
  } catch (error) {
    console.error('Delete Job Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error deleting job opening.' });
  }
});

// Route: POST /api/careers/apply
// Submit candidate application with Resume upload
router.post('/apply', upload.single('resume'), async (req, res) => {
  try {
    const { fullName, email, phone, position, message } = req.body;

    // Validation
    if (!fullName || !email || !phone || !position) {
      // If file was uploaded but fields are missing, delete file to clean up space
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({ success: false, message: 'Please provide all required fields (Name, Email, Phone, Position).' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please attach your resume.' });
    }

    // Save to Database
    const newApplication = new Application({
      fullName,
      email,
      phone,
      position,
      message,
      resumePath: req.file.path,
      resumeName: req.file.originalname
    });

    await newApplication.save();

    // Send Email to HR with Resume Attachment (Fail-safe)
    try {
      if (process.env.SMTP_USER && process.env.SMTP_USER !== 'your_smtp_username') {
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: parseInt(process.env.SMTP_PORT) || 2525,
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
          }
        });

        // Email to HR Desk
        const mailOptionsHR = {
          from: `"Glensky Spirits Careers" <${process.env.SMTP_USER}>`,
          to: process.env.RECEIVER_EMAIL || 'info@glenskyspirits.com',
          subject: `New Job Application: ${position} - ${fullName}`,
          html: `
            <h2>New Job Application Received</h2>
            <p><strong>Applicant Name:</strong> ${fullName}</p>
            <p><strong>Email Address:</strong> ${email}</p>
            <p><strong>Phone Number:</strong> ${phone}</p>
            <p><strong>Position Applied For:</strong> ${position}</p>
            <p><strong>Cover Message:</strong></p>
            <p>${message ? message.replace(/\n/g, '<br>') : 'None'}</p>
          `,
          attachments: [
            {
              filename: req.file.originalname,
              path: req.file.path
            }
          ]
        };

        await transporter.sendMail(mailOptionsHR);
        console.log(`HR Application notification email sent for: ${newApplication._id}`);
      } else {
        console.log('SMTP credentials not configured. Skipping applicant notification email.');
      }
    } catch (mailError) {
      console.error('Failed to send email notification to HR:', mailError.message);
    }

    return res.status(201).json({
      success: true,
      message: 'Application submitted successfully.',
      data: newApplication
    });
  } catch (error) {
    console.error('Application Submission Error:', error.message);
    // Cleanup file if an exception occurs
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (err) {}
    }
    return res.status(500).json({ success: false, message: error.message || 'Server error. Please try again later.' });
  }
});

module.exports = router;
