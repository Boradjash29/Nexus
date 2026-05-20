const mongoose = require('mongoose');

const reactionSchema = new mongoose.Schema({
  emoji: String,
  users: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { _id: false });

const messageSchema = new mongoose.Schema({
  channel:   { type: mongoose.Schema.Types.ObjectId, ref: 'Channel', default: null },
  dm:        { type: mongoose.Schema.Types.ObjectId, ref: 'DM', default: null },
  sender:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text:      { type: String, required: true, trim: true, maxlength: 2000 },
  reactions: [reactionSchema]
}, { timestamps: true });

messageSchema.index({ channel: 1, createdAt: 1 });
messageSchema.index({ dm: 1, createdAt: 1 });

module.exports = mongoose.model('Message', messageSchema);
