const express = require('express');
const router = express.Router();
const Stat = require('../models/Stat');
const { protect } = require('../middleware/auth');

// Route: GET /api/stats
// Description: Fetch all stats counters (Public)
router.get('/', async (req, res) => {
  try {
    const stats = await Stat.find().sort({ createdAt: 1 });
    return res.status(200).json({ success: true, count: stats.length, data: stats });
  } catch (error) {
    console.error('Fetch Stats Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error fetching stats.' });
  }
});

// Route: PUT /api/stats/:id
// Description: Update a stat counter (Admin protected)
router.put('/:id', protect, async (req, res) => {
  try {
    const { value, suffix, label, desc, iconIndex } = req.body;

    const stat = await Stat.findById(req.params.id);
    if (!stat) {
      return res.status(404).json({ success: false, message: 'Stat record not found.' });
    }

    if (value !== undefined) stat.value = value;
    if (suffix !== undefined) stat.suffix = suffix;
    if (label !== undefined) stat.label = label;
    if (desc !== undefined) stat.desc = desc;
    if (iconIndex !== undefined) stat.iconIndex = iconIndex;

    await stat.save();
    return res.status(200).json({ success: true, message: 'Stat updated successfully.', data: stat });
  } catch (error) {
    console.error('Update Stat Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error updating stat.' });
  }
});

module.exports = router;
