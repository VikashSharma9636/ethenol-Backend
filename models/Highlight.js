const mongoose = require('mongoose');

const HighlightSchema = new mongoose.Schema({
  text: {
    type: String,
    required: [true, 'Highlight text is required'],
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Highlight', HighlightSchema);
