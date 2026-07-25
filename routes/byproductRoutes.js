const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const ByProduct = require('../models/ByProduct');
const { protect } = require('../middleware/auth');
const imageUpload = require('../middleware/imageUpload');

// Route: GET /api/byproducts
// Description: Get all byproducts (Public)
router.get('/', async (req, res) => {
  try {
    const products = await ByProduct.find().sort({ createdAt: 1 });
    return res.status(200).json({ success: true, count: products.length, data: products });
  } catch (error) {
    console.error('Fetch Byproducts Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error fetching byproducts.' });
  }
});

// Route: POST /api/byproducts
// Description: Add new byproduct (Admin protected + Image Upload)
router.post('/', protect, imageUpload.single('image'), async (req, res) => {
  try {
    const { name, category, tag, shortDesc, description, benefits, applications, specs } = req.body;

    if (!name || !category || !tag || !shortDesc || !description) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(400).json({ success: false, message: 'Please provide all required product text fields.' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please select a product image to upload.' });
    }

    // Parse variables since they might be sent as JSON stringified strings inside FormData
    let parsedBenefits = [];
    let parsedApplications = [];
    let parsedSpecs = {};

    try {
      parsedBenefits = typeof benefits === 'string' ? JSON.parse(benefits) : (benefits || []);
      parsedApplications = typeof applications === 'string' ? JSON.parse(applications) : (applications || []);
      parsedSpecs = typeof specs === 'string' ? JSON.parse(specs) : (specs || {});
    } catch (e) {
      console.warn('Fallback parser mapping: ', e.message);
    }

    const imgUrl = `/uploads/gallery/${req.file.filename}`;

    const newProduct = new ByProduct({
      name,
      category,
      tag,
      shortDesc,
      description,
      img: imgUrl,
      benefits: parsedBenefits,
      applications: parsedApplications,
      specs: parsedSpecs
    });

    await newProduct.save();
    return res.status(201).json({ success: true, message: 'By-Product created successfully.', data: newProduct });
  } catch (error) {
    if (req.file) {
      try { fs.unlinkSync(req.file.path); } catch (err) {}
    }
    console.error('Create Byproduct Error:', error.message);
    return res.status(500).json({ success: false, message: error.message || 'Server error creating byproduct.' });
  }
});

// Route: DELETE /api/byproducts/:id
// Description: Delete byproduct (Admin protected)
router.delete('/:id', protect, async (req, res) => {
  try {
    const product = await ByProduct.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'By-Product not found.' });
    }

    // Try deleting local file
    if (product.img && product.img.startsWith('/uploads/')) {
      try {
        const filePath = path.join(__dirname, '..', product.img);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      } catch (err) {
        console.error('File clean up failed:', err.message);
      }
    }

    await product.deleteOne();
    return res.status(200).json({ success: true, message: 'By-Product deleted successfully.' });
  } catch (error) {
    console.error('Delete Byproduct Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error deleting byproduct.' });
  }
});

module.exports = router;
