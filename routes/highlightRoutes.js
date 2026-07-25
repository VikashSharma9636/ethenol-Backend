const express = require('express');
const router = express.Router();
const Highlight = require('../models/Highlight');
const { protect } = require('../middleware/auth');

// Route: GET /api/highlights
// Description: Fetch all active highlight tickers (Public)
router.get('/', async (req, res) => {
  try {
    const highlights = await Highlight.find().sort({ createdAt: 1 });
    return res.status(200).json({ success: true, count: highlights.length, data: highlights });
  } catch (error) {
    console.error('Fetch Highlights Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error fetching highlights.' });
  }
});

// Route: POST /api/highlights
// Description: Create a new highlight ticker alert (Admin protected)
router.post('/', protect, async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: 'Highlight text is required.' });
    }

    const newHighlight = new Highlight({ text: text.trim() });
    await newHighlight.save();

    return res.status(201).json({ success: true, data: newHighlight });
  } catch (error) {
    console.error('Create Highlight Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error creating highlight.' });
  }
});

// Route: DELETE /api/highlights/:id
// Description: Delete/Remove a highlight ticker (Admin protected)
router.delete('/:id', protect, async (req, res) => {
  try {
    const highlight = await Highlight.findById(req.params.id);
    if (!highlight) {
      return res.status(404).json({ success: false, message: 'Highlight not found.' });
    }

    await highlight.deleteOne();
    return res.status(200).json({ success: true, message: 'Highlight deleted successfully.' });
  } catch (error) {
    console.error('Delete Highlight Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error deleting highlight.' });
  }
});

module.exports = router;
