const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

const formatUser = (user) => ({
  _id: user._id,
  username: user.username,
  email: user.email,
  avatarColor: user.avatarColor,
  initials: user.initials,
  status: user.status
});

exports.register = async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) return res.status(400).json({ error: 'All fields required' });
  if (username.length < 2 || username.length > 20) return res.status(400).json({ error: 'Username must be 2–20 characters' });
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Invalid email format' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });

  const emailExists = await User.findOne({ email });
  if (emailExists) return res.status(400).json({ error: 'Email already in use' });
  const usernameExists = await User.findOne({ username });
  if (usernameExists) return res.status(400).json({ error: 'Username already taken' });

  const user = await User.create({ username, email, password });
  res.status(201).json({ message: 'Registration successful' });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

  const user = await User.findOne({ email });
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  res.json({ token: generateToken(user._id), user: formatUser(user) });
};
