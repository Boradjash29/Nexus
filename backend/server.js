require('dotenv').config();
const express  = require('express');
const http     = require('http');
const { Server: SocketServer } = require('socket.io');
const cors     = require('cors');
const helmet   = require('helmet');
const mongoose = require('mongoose');
const jwt      = require('jsonwebtoken');

const authRoutes    = require('./routes/authRoutes');
const serverRoutes  = require('./routes/serverRoutes');
const channelRoutes = require('./routes/channelRoutes');
const dmRoutes      = require('./routes/dmRoutes');
const { apiLimiter } = require('./middlewares/rateLimiter');

const User    = require('./models/User');
const Server  = require('./models/Server');
const Channel = require('./models/Channel');
const Message = require('./models/Message');
const DM      = require('./models/DM');

const app    = express();
const server = http.createServer(app);

// ───── DB ──────────────────────────────────────────
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Connected to MongoDB successfully'))
  .catch(err => console.error('MongoDB error:', err));

// ───── MIDDLEWARES ─────────────────────────────────
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(cors({ origin: '*', methods: ['GET','POST','PUT','PATCH','DELETE'], credentials: true }));
app.use(express.json());
app.use('/api', apiLimiter);

// ───── REST ROUTES ─────────────────────────────────
app.get('/health', (_, res) => res.json({ status: 'ok' }));
app.use('/api/auth',                  authRoutes);
app.use('/api/servers',               serverRoutes);
app.use('/api/servers/:sid/channels', channelRoutes);
app.use('/api/channels',              channelRoutes);
app.use('/api/dm',                    dmRoutes);

// ───── SOCKET.IO ───────────────────────────────────
const io = new SocketServer(server, {
  cors: { origin: '*', methods: ['GET','POST'] }
});

// Socket auth middleware
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error('Authentication error'));
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return next(new Error('User not found'));
    socket.user = user;
    next();
  } catch { next(new Error('Authentication error')); }
});

// Track connected sockets per userId for status broadcast
const userSockets = {}; // userId -> Set of socketIds

io.on('connection', async (socket) => {
  const userId = socket.user._id.toString();
  if (!userSockets[userId]) userSockets[userId] = new Set();
  userSockets[userId].add(socket.id);

  // Rate limit
  socket.msgCount = 0;
  const resetInterval = setInterval(() => { socket.msgCount = 0; }, 60000);

  // Set user status to their saved preference
  const user = await User.findById(userId);
  const newStatus = user.savedStatus || 'online';
  await User.findByIdAndUpdate(userId, { status: newStatus });
  broadcastStatusToSharedServers(userId, newStatus);

  // ── Status ──────────────────────────────────────
  socket.on('set_status', async ({ status }) => {
    const valid = ['online', 'idle', 'dnd', 'offline'];
    if (!valid.includes(status)) return;
    await User.findByIdAndUpdate(userId, { status, savedStatus: status });
    broadcastStatusToSharedServers(userId, status);
  });

  // ── Servers ─────────────────────────────────────
  socket.on('join_server', async ({ serverId }) => {
    const srv = await Server.findById(serverId);
    if (!srv) return;
    const isMember = srv.members.some(m => m.user.equals(userId));
    if (!isMember) return;
    socket.join(`server:${serverId}`);
  });

  // ── Channels ────────────────────────────────────
  socket.on('join_channel', async ({ channelId }) => {
    const channel = await Channel.findById(channelId).populate('server');
    if (!channel) return;

    const srv = await Server.findById(channel.server._id || channel.server);
    if (!srv) return;
    const isMember = srv.members.some(m => m.user.equals(userId));
    if (!isMember) return;

    // Leave previous channel
    if (socket.currentChannel) socket.leave(`channel:${socket.currentChannel}`);
    socket.join(`channel:${channelId}`);
    socket.currentChannel = channelId;

    // Send history
    const messages = await Message.find({ channel: channelId })
      .populate('sender', 'username avatarColor initials')
      .sort({ createdAt: 1 })
      .limit(50);
    socket.emit('channel_history', { channelId, messages });
  });

  // ── Channel Messages ─────────────────────────────
  socket.on('send_message', async ({ channelId, text }) => {
    if (!channelId || !text?.trim()) return;
    if (++socket.msgCount > 30) return socket.emit('error', { message: 'Slow down!' });

    const channel = await Channel.findById(channelId);
    if (!channel) return;
    const srv = await Server.findById(channel.server);
    if (!srv?.members.some(m => m.user.equals(userId))) return;

    const msg = await Message.create({
      channel: channelId,
      sender: userId,
      text: text.trim()
    });
    const populated = await Message.findById(msg._id).populate('sender', 'username avatarColor initials');
    io.to(`channel:${channelId}`).emit('new_message', populated);
  });

  // ── DMs ──────────────────────────────────────────
  socket.on('join_dm', async ({ dmId }) => {
    const dm = await DM.findById(dmId);
    if (!dm || !dm.participants.includes(userId)) return;

    if (socket.currentDM) socket.leave(`dm:${socket.currentDM}`);
    socket.join(`dm:${dmId}`);
    socket.currentDM = dmId;

    const messages = await Message.find({ dm: dmId })
      .populate('sender', 'username avatarColor initials')
      .sort({ createdAt: 1 })
      .limit(50);
    socket.emit('dm_history', { dmId, messages });
  });

  socket.on('send_dm', async ({ dmId, text }) => {
    if (!dmId || !text?.trim()) return;
    if (++socket.msgCount > 30) return socket.emit('error', { message: 'Slow down!' });

    const dm = await DM.findById(dmId);
    if (!dm || !dm.participants.includes(userId)) return;

    const msg = await Message.create({ dm: dmId, sender: userId, text: text.trim() });
    const populated = await Message.findById(msg._id).populate('sender', 'username avatarColor initials');
    io.to(`dm:${dmId}`).emit('new_dm_message', populated);

    // Also notify offline participant via their personal room
    dm.participants.forEach(pid => {
      if (pid.toString() !== userId) {
        io.to(`user:${pid}`).emit('dm_notification', { dmId, message: populated });
      }
    });
  });

  // Personal room (for DM notifications)
  socket.join(`user:${userId}`);

  // ── Reactions ───────────────────────────────────
  socket.on('add_reaction', async ({ messageId, emoji }) => {
    const msg = await Message.findById(messageId);
    if (!msg) return;

    let reaction = msg.reactions.find(r => r.emoji === emoji);
    if (reaction) {
      const idx = reaction.users.indexOf(userId);
      if (idx > -1) {
        reaction.users.splice(idx, 1);
        if (!reaction.users.length) msg.reactions = msg.reactions.filter(r => r.emoji !== emoji);
      } else {
        reaction.users.push(userId);
      }
    } else {
      msg.reactions.push({ emoji, users: [userId] });
    }

    await msg.save();
    const populated = await Message.findById(msg._id).populate('sender', 'username avatarColor initials');

    const room = msg.channel ? `channel:${msg.channel}` : `dm:${msg.dm}`;
    io.to(room).emit('message_updated', populated);
  });

  // ── Typing ──────────────────────────────────────
  socket.on('typing_start', ({ channelId, dmId }) => {
    const room = channelId ? `channel:${channelId}` : `dm:${dmId}`;
    socket.to(room).emit('user_typing', { userId, username: socket.user.username });
  });
  socket.on('typing_stop', ({ channelId, dmId }) => {
    const room = channelId ? `channel:${channelId}` : `dm:${dmId}`;
    socket.to(room).emit('user_stopped_typing', { userId });
  });

  // ── Disconnect ──────────────────────────────────
  socket.on('disconnect', async () => {
    clearInterval(resetInterval);
    userSockets[userId]?.delete(socket.id);

    if (!userSockets[userId]?.size) {
      delete userSockets[userId];
      await User.findByIdAndUpdate(userId, { status: 'offline', lastSeen: new Date() });
      broadcastStatusToSharedServers(userId, 'offline');
    }
  });
});

async function broadcastStatusToSharedServers(userId, status) {
  const servers = await Server.find({ 'members.user': userId }).select('_id');
  servers.forEach(srv => {
    io.to(`server:${srv._id}`).emit('member_status_update', { userId, status });
  });
}

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`Backend running on port ${PORT}`));