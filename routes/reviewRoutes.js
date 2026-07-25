const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const { protect } = require('../middleware/auth');

// Route: GET /api/reviews
// Description: Get all approved reviews (Public)
router.get('/', async (req, res) => {
  try {
    const reviews = await Review.find({ status: 'approved' }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: reviews.length, data: reviews });
  } catch (error) {
    console.error('Fetch Approved Reviews Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error fetching reviews.' });
  }
});

// Route: POST /api/reviews
// Description: Submit a new review (Public - goes to pending)
router.post('/', async (req, res) => {
  try {
    const { name, email, rating, text, avatarBg } = req.body;

    if (!name || !email || !rating || !text) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields (Name, Email, Rating, Message).' });
    }

    // Check if user has already reviewed
    const existingReview = await Review.findOne({ email: email.toLowerCase() });
    if (existingReview) {
      return res.status(400).json({ success: false, message: 'A review has already been submitted using this email address.' });
    }

    const newReview = new Review({
      name,
      email,
      rating,
      text,
      avatarBg: avatarBg || '#10b981',
      status: 'pending' // Review enters moderation queue
    });

    await newReview.save();
    return res.status(201).json({
      success: true,
      message: 'Review submitted successfully. It is pending approval.',
      data: newReview
    });
  } catch (error) {
    console.error('Submit Review Error:', error.message);
    return res.status(500).json({ success: false, message: error.message || 'Server error submitting review.' });
  }
});

// Route: GET /api/reviews/admin
// Description: Get all reviews for admin moderation (Admin protected)
router.get('/admin', protect, async (req, res) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: reviews.length, data: reviews });
  } catch (error) {
    console.error('Admin Fetch Reviews Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error fetching reviews.' });
  }
});

// Route: PUT /api/reviews/admin/:id/approve
// Description: Approve/Proceed a pending review (Admin protected)
router.put('/admin/:id/approve', protect, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found.' });
    }

    review.status = 'approved';
    await review.save();

    return res.status(200).json({ success: true, message: 'Review approved successfully.', data: review });
  } catch (error) {
    console.error('Approve Review Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error approving review.' });
  }
});

// Route: DELETE /api/reviews/admin/:id
// Description: Delete/Remove a review (Admin protected)
router.delete('/admin/:id', protect, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found.' });
    }

    await review.deleteOne();
    return res.status(200).json({ success: true, message: 'Review deleted successfully.' });
  } catch (error) {
    console.error('Delete Review Error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error deleting review.' });
  }
});

module.exports = router;
