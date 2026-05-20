const mongoose = require('mongoose');

const channelSchema = new mongoose.Schema({
  server:  { type: mongoose.Schema.Types.ObjectId, ref: 'Server', required: true },
  name:    { type: String, required: true, trim: true, lowercase: true, maxlength: 30 },
  type:    { type: String, enum: ['text'], default: 'text' }
}, { timestamps: true });

module.exports = mongoose.model('Channel', channelSchema);
