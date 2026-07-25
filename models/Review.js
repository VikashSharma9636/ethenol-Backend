const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: 1,
    max: 5
  },
  text: {
    type: String,
    required: [true, 'Review text is required'],
    trim: true,
    minlength: [10, 'Review text must be at least 10 characters']
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  avatarBg: {
    type: String,
    default: '#10b981'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Avoid multiple reviews from same email
ReviewSchema.index({ email: 1 }, { unique: false });

module.exports = mongoose.model('Review', ReviewSchema);
