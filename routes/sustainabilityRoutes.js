const express = require('express');
const router = express.Router();
const Sustainability = require('../models/Sustainability');
const { protect } = require('../middleware/auth');

// Route: GET /api/sustainability
// Description: Get all sustainability tab details (Public)
router.get('/', async (req, res) => {
  try {
    const list = await Sustainability.find();
    // Return key-mapped structure so the frontend can easily read it
    const contents = {};
    list.forEach(item => {
      contents[item.tabId] = {
        title: item.title,
        lead: item.lead,
        items: item.items,
        metric: item.metric
      };
    });
    return res.status(200).json({ success: true, count: list.length, data: contents });
  } catch (error) {
    console.error('Fetch Sustainability Contents Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error fetching sustainability contents.' });
  }
});

// Route: PUT /api/sustainability/:tabId
// Description: Update a specific sustainability tab's contents (Admin protected)
router.put('/:tabId', protect, async (req, res) => {
  try {
    const { title, lead, items, metric } = req.body;
    const { tabId } = req.params;

    const record = await Sustainability.findOne({ tabId });
    if (!record) {
      return res.status(404).json({ success: false, message: `Sustainability record for tabId '${tabId}' not found.` });
    }

    if (title !== undefined) record.title = title;
    if (lead !== undefined) record.lead = lead;
    if (items !== undefined) record.items = items;
    if (metric !== undefined) record.metric = metric;

    await record.save();
    return res.status(200).json({ success: true, message: 'Sustainability record updated successfully.', data: record });
  } catch (error) {
    console.error('Update Sustainability Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error updating sustainability records.' });
  }
});

module.exports = router;
