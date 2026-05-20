const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true, minlength: 2, maxlength: 20 },
  email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  avatarColor: { type: String, default: () => {
    const colors = ['#5865f2','#57f287','#fee75c','#eb459e','#ed4245','#3ba55c','#faa61a','#00b0f4'];
    return colors[Math.floor(Math.random() * colors.length)];
  }},
  initials: { type: String },
  status: { type: String, enum: ['online','idle','dnd','offline'], default: 'offline' },
  savedStatus: { type: String, enum: ['online','idle','dnd','offline'], default: 'online' },
  lastSeen: { type: Date, default: Date.now }
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  if (!this.initials) {
    this.initials = this.username.substring(0, 2).toUpperCase();
  }
  next();
});

userSchema.methods.comparePassword = async function(candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('User', userSchema);
