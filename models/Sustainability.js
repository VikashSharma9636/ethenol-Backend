const mongoose = require('mongoose');

const SustainabilityItemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  desc: {
    type: String,
    required: true,
    trim: true
  }
});

const SustainabilitySchema = new mongoose.Schema({
  tabId: {
    type: String,
    required: true,
    unique: true,
    enum: ['sustainability', 'safety', 'community']
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  lead: {
    type: String,
    required: true,
    trim: true
  },
  items: [SustainabilityItemSchema],
  metric: {
    val: {
      type: String,
      required: true,
      trim: true
    },
    label: {
      type: String,
      required: true,
      trim: true
    },
    desc: {
      type: String,
      required: true,
      trim: true
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Sustainability', SustainabilitySchema);
