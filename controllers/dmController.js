const DM      = require('../models/DM');
const Message = require('../models/Message');
const User    = require('../models/User');

// GET /api/dm — all DM conversations for user
exports.getMyDMs = async (req, res) => {
  const dms = await DM.find({ participants: req.user._id })
    .populate('participants', 'username avatarColor initials status lastSeen');
  res.json(dms);
};

// POST /api/dm/:userId — open or get DM with another user
exports.openDM = async (req, res) => {
  const other = await User.findById(req.params.userId).select('username avatarColor initials status lastSeen');
  if (!other) return res.status(404).json({ error: 'User not found' });
  if (other._id.equals(req.user._id)) return res.status(400).json({ error: 'Cannot DM yourself' });

  let dm = await DM.findOne({ participants: { $all: [req.user._id, other._id], $size: 2 } })
    .populate('participants', 'username avatarColor initials status lastSeen');

  if (!dm) {
    dm = await DM.create({ participants: [req.user._id, other._id] });
    dm = await DM.findById(dm._id).populate('participants', 'username avatarColor initials status lastSeen');
  }
  res.json(dm);
};

// GET /api/dm/:dmId/messages — load DM history
exports.getDMMessages = async (req, res) => {
  const dm = await DM.findById(req.params.dmId);
  if (!dm) return res.status(404).json({ error: 'DM not found' });
  if (!dm.participants.includes(req.user._id)) return res.status(403).json({ error: 'Access denied' });

  const messages = await Message.find({ dm: dm._id })
    .populate('sender', 'username avatarColor initials')
    .sort({ createdAt: 1 })
    .limit(50);
  res.json(messages);
};
