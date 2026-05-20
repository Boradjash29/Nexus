const Channel = require('../models/Channel');
const Server  = require('../models/Server');
const Message = require('../models/Message');

// POST /api/servers/:serverId/channels
exports.createChannel = async (req, res) => {
  const server = await Server.findById(req.params.serverId);
  if (!server) return res.status(404).json({ error: 'Server not found' });

  const member = server.members.find(m => m.user.equals(req.user._id));
  if (!member || (member.role !== 'owner' && member.role !== 'admin'))
    return res.status(403).json({ error: 'Only owner/admin can create channels' });

  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'Channel name required' });

  const channel = await Channel.create({ server: server._id, name: name.toLowerCase().trim().replace(/\s+/g, '-') });
  res.status(201).json(channel);
};

// DELETE /api/channels/:id
exports.deleteChannel = async (req, res) => {
  const channel = await Channel.findById(req.params.id);
  if (!channel) return res.status(404).json({ error: 'Channel not found' });

  const server = await Server.findById(channel.server);
  const member = server.members.find(m => m.user.equals(req.user._id));
  if (!member || (member.role !== 'owner' && member.role !== 'admin'))
    return res.status(403).json({ error: 'Only owner/admin can delete channels' });

  await Message.deleteMany({ channel: channel._id });
  await Channel.findByIdAndDelete(channel._id);
  res.json({ message: 'Channel deleted' });
};
