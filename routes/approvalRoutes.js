const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const Approval = require('../models/Approval');
const { protect } = require('../middleware/auth');
const documentUpload = require('../middleware/documentUpload');

// Route: GET /api/approvals
// Description: Fetch all government approval/NOC documents
router.get('/', async (req, res) => {
  try {
    const documents = await Approval.find().sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: documents.length, data: documents });
  } catch (error) {
    console.error('Fetch Approvals Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error fetching approval documents.' });
  }
});

// Route: POST /api/approvals
// Description: Create a new approval document with file upload (Admin protected)
router.post('/', protect, documentUpload.single('document'), async (req, res) => {
  try {
    const { title } = req.body;

    if (!title) {
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({ success: false, message: 'Please provide a Document Title.' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please select a file to upload.' });
    }

    // Dynamic public URL path for static server serving
    const documentUrlPath = `/uploads/approvals/${req.file.filename}`;

    const newApproval = new Approval({
      title,
      documentPath: documentUrlPath,
      documentName: req.file.originalname
    });

    await newApproval.save();
    return res.status(201).json({ success: true, data: newApproval });
  } catch (error) {
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (err) {}
    }
    console.error('Create Approval Error:', error.message);
    return res.status(500).json({ success: false, message: error.message || 'Server error creating approval document.' });
  }
});

// Route: DELETE /api/approvals/:id
// Description: Remove an approval document and delete its physical file (Admin protected)
router.delete('/:id', protect, async (req, res) => {
  try {
    const document = await Approval.findById(req.params.id);
    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    // Delete the file from the filesystem if it exists
    const filename = document.documentPath.split('/').pop();
    const filePath = path.join(__dirname, '../uploads/approvals', filename);
    
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (fsErr) {
      console.error('Failed to delete physical file:', fsErr.message);
    }

    await document.deleteOne();
    return res.status(200).json({ success: true, message: 'Document removed successfully' });
  } catch (error) {
    console.error('Delete Approval Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error deleting approval document.' });
  }
});

module.exports = router;
