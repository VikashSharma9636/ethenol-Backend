const mongoose = require('mongoose');

const ByProductSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Product category is required'],
    enum: ['feed', 'industrial', 'construction'],
    default: 'feed'
  },
  tag: {
    type: String,
    required: [true, 'Product tag is required'],
    trim: true
  },
  shortDesc: {
    type: String,
    required: [true, 'Short description is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Full description is required'],
    trim: true
  },
  img: {
    type: String,
    required: [true, 'Image path is required']
  },
  benefits: {
    type: [String],
    default: []
  },
  applications: {
    type: [String],
    default: []
  },
  specs: {
    type: Map,
    of: String,
    default: {}
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ByProduct', ByProductSchema);
