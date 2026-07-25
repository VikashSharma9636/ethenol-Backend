const mongoose = require('mongoose');

const GallerySchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Gallery title is required'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Gallery category is required'],
    enum: ['plant', 'safety', 'people'],
    default: 'plant'
  },
  tag: {
    type: String,
    required: [true, 'Gallery tag is required'],
    trim: true
  },
  desc: {
    type: String,
    trim: true
  },
  img: {
    type: String,
    required: [true, 'Image path/URL is required']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Gallery', GallerySchema);
