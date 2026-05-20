const Server = require('../models/Server');
const Channel = require('../models/Channel');
const Message = require('../models/Message');
const crypto = require('crypto');

const generateInviteCode = () => crypto.randomBytes(3).toString('hex').toUpperCase();

// GET /api/servers — all servers for the logged-in user
exports.getMyServers = async (req, res) => {
  const servers = await Server.find({ 'members.user': req.user._id })
    .select('name icon inviteCode owner members');
  res.json(servers);
};

// POST /api/servers — create a server
exports.createServer = async (req, res) => {
  const { name, icon } = req.body;
  if (!name || !name.trim()) return res.status(400).json({ error: 'Server name is required' });

  let inviteCode;
  do { inviteCode = generateInviteCode(); }
  while (await Server.findOne({ inviteCode }));

  const server = await Server.create({
    name: name.trim(),
    icon: icon || '🌐',
    inviteCode,
    owner: req.user._id,
    members: [{ user: req.user._id, role: 'owner' }]
  });

  // Create default "general" channel
  await Channel.create({ server: server._id, name: 'general' });

  const populated = await Server.findById(server._id)
    .populate('members.user', 'username avatarColor initials status');
  res.status(201).json(populated);
};

// GET /api/servers/:id — get server detail with channels + members
exports.getServer = async (req, res) => {
  const server = await Server.findById(req.params.id)
    .populate('members.user', 'username avatarColor initials status lastSeen');
  if (!server) return res.status(404).json({ error: 'Server not found' });

  const isMember = server.members.some(m => m.user._id.equals(req.user._id));
  if (!isMember) return res.status(403).json({ error: 'Access denied' });

  const channels = await Channel.find({ server: server._id });
  res.json({ server, channels });
};

// POST /api/servers/join/:inviteCode — join via invite
exports.joinServer = async (req, res) => {
  const server = await Server.findOne({ inviteCode: req.params.inviteCode.toUpperCase() });
  if (!server) return res.status(404).json({ error: 'Invalid invite code' });

  const alreadyMember = server.members.some(m => m.user.equals(req.user._id));
  if (alreadyMember) return res.status(400).json({ error: 'Already a member of this server' });

  server.members.push({ user: req.user._id, role: 'member' });
  await server.save();

  const populated = await Server.findById(server._id)
    .populate('members.user', 'username avatarColor initials status lastSeen');
  const channels = await Channel.find({ server: server._id });
  res.json({ server: populated, channels });
};

// DELETE /api/servers/:id/leave — leave server
exports.leaveServer = async (req, res) => {
  const server = await Server.findById(req.params.id);
  if (!server) return res.status(404).json({ error: 'Server not found' });
  if (server.owner.equals(req.user._id)) return res.status(400).json({ error: 'Owner cannot leave. Delete the server instead.' });

  server.members = server.members.filter(m => !m.user.equals(req.user._id));
  await server.save();
  res.json({ message: 'Left server' });
};

// PATCH /api/servers/:id — rename or change icon (owner/admin)
exports.updateServer = async (req, res) => {
  const server = await Server.findById(req.params.id);
  if (!server) return res.status(404).json({ error: 'Server not found' });

  const member = server.members.find(m => m.user.equals(req.user._id));
  if (!member || (member.role !== 'owner' && member.role !== 'admin'))
    return res.status(403).json({ error: 'Insufficient permissions' });

  if (req.body.name) server.name = req.body.name.trim();
  if (req.body.icon) server.icon = req.body.icon;
  await server.save();
  res.json(server);
};

// DELETE /api/servers/:id — delete server (owner only)
exports.deleteServer = async (req, res) => {
  const server = await Server.findById(req.params.id);
  if (!server) return res.status(404).json({ error: 'Server not found' });
  if (!server.owner.equals(req.user._id)) return res.status(403).json({ error: 'Only the owner can delete this server' });

  const channels = await Channel.find({ server: server._id });
  const channelIds = channels.map(c => c._id);
  await Message.deleteMany({ channel: { $in: channelIds } });
  await Channel.deleteMany({ server: server._id });
  await Server.findByIdAndDelete(server._id);
  res.json({ message: 'Server deleted' });
};

// PATCH /api/servers/:id/members/:userId/role — change role (owner only)
exports.updateMemberRole = async (req, res) => {
  const { role } = req.body;
  if (!['admin', 'member'].includes(role)) return res.status(400).json({ error: 'Invalid role' });

  const server = await Server.findById(req.params.id);
  if (!server) return res.status(404).json({ error: 'Server not found' });
  if (!server.owner.equals(req.user._id)) return res.status(403).json({ error: 'Only the owner can change roles' });

  const member = server.members.find(m => m.user.equals(req.params.userId));
  if (!member) return res.status(404).json({ error: 'Member not found' });
  member.role = role;
  await server.save();
  res.json({ message: 'Role updated' });
};
