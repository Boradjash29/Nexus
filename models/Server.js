const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  role: { type: String, enum: ['owner', 'admin', 'member'], default: 'member' }
}, { _id: false });

const serverSchema = new mongoose.Schema({
  name:       { type: String, required: true, trim: true, maxlength: 50 },
  icon:       { type: String, default: '🌐' },
  inviteCode: { type: String, unique: true },
  owner:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members:    [memberSchema]
}, { timestamps: true });

module.exports = mongoose.model('Server', serverSchema);
