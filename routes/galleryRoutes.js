const express = require('express');
const router = express.Router();
const fs = require('fs');
const Gallery = require('../models/Gallery');
const { protect } = require('../middleware/auth');
const imageUpload = require('../middleware/imageUpload');

// Route: GET /api/gallery
// Fetch all gallery items
router.get('/', async (req, res) => {
  try {
    const items = await Gallery.find().sort({ createdAt: 1 });
    return res.status(200).json({ success: true, count: items.length, data: items });
  } catch (error) {
    console.error('Fetch Gallery Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error fetching gallery items.' });
  }
});

// Route: POST /api/gallery
// Create a new gallery item with file upload (Admin protected)
router.post('/', protect, imageUpload.single('image'), async (req, res) => {
  try {
    const { title, category, tag, desc } = req.body;

    if (!title || !category || !tag) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(400).json({ success: false, message: 'Please provide Title, Category and Tag.' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please select an image file to upload.' });
    }

    // Dynamic public URL for the static server mapping
    const imgUrl = `/uploads/gallery/${req.file.filename}`;

    const newItem = new Gallery({
      title,
      category,
      tag,
      desc,
      img: imgUrl
    });

    await newItem.save();
    return res.status(201).json({ success: true, data: newItem });
  } catch (error) {
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (err) {}
    }
    console.error('Create Gallery Item Error:', error.message);
    return res.status(500).json({ success: false, message: error.message || 'Server error creating gallery item.' });
  }
});

// Route: DELETE /api/gallery/:id
// Delete a gallery item (Admin protected)
router.delete('/:id', protect, async (req, res) => {
  try {
    const item = await Gallery.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Gallery item not found' });
    }
    await item.deleteOne();
    return res.status(200).json({ success: true, message: 'Gallery item removed successfully' });
  } catch (error) {
    console.error('Delete Gallery Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error deleting gallery item.' });
  }
});
module.exports = router;
