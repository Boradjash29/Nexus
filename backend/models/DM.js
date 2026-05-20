const mongoose = require('mongoose');

const dmSchema = new mongoose.Schema({
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

dmSchema.index({ participants: 1 });

module.exports = mongoose.model('DM', dmSchema);
