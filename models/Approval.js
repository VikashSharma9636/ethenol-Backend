const mongoose = require('mongoose');

const ApprovalSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Document title is required'],
    trim: true
  },
  documentPath: {
    type: String,
    required: [true, 'Document path is required']
  },
  documentName: {
    type: String,
    required: [true, 'Document original name is required']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Approval', ApprovalSchema);
