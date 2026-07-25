const mongoose = require('mongoose');

const StatSchema = new mongoose.Schema({
  value: {
    type: String,
    required: [true, 'Value is required'],
    trim: true
  },
  suffix: {
    type: String,
    required: [true, 'Suffix is required'],
    trim: true
  },
  label: {
    type: String,
    required: [true, 'Label is required'],
    trim: true
  },
  desc: {
    type: String,
    required: [true, 'Description is required'],
    trim: true
  },
  iconIndex: {
    type: Number,
    required: true,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Stat', StatSchema);
