const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username:  { type: String, required: true, unique: true, trim: true, minlength: 2, maxlength: 20 },
  email:     { type: String, required: true, unique: true, trim: true, lowercase: true },
  emailVerified: { type: Boolean, default: false },
  emailVerifiedAt: { type: Date },
  phone:     { type: String, trim: true, default: undefined },
  phoneVerified: { type: Boolean, default: false },
  phoneVerifiedAt: { type: Date },
  password:  { type: String, required: true, minlength: 6 },
  avatar:    { type: String, default: '' },
  bio:       { type: String, default: '', maxlength: 200 },
  studentId: { type: String, default: '' },
  major:     { type: String, default: '' },
  grade:     { type: String, default: '' },
  wechat:    { type: String, default: '' },
  role:      { type: String, enum: ['user', 'admin', 'sub_admin'], default: 'user' },
  adminPermissions: [{ type: String, trim: true, maxlength: 60 }],
  adminNote: { type: String, default: '', trim: true, maxlength: 300 },
  status:    { type: String, enum: ['active', 'banned', 'deletion_pending', 'deleted'], default: 'active' },
  stats: {
    postCount:   { type: Number, default: 0 },
    likeCount:   { type: Number, default: 0 },
    viewCount:   { type: Number, default: 0 },
  },
  trustScore: { type: Number, default: 50, min: 0, max: 100 },
  isOnline: { type: Boolean, default: false },
  lastActiveAt: { type: Date, default: Date.now },
  notifications: { type: Number, default: 0 },
  points: { type: Number, default: 0, min: 0 },
  lastCheckInAt: { type: Date },
  loginFailedCount: { type: Number, default: 0 },
  loginLockedUntil: { type: Date },
  tokenVersion: { type: Number, default: 0 },
  passwordChangedAt: { type: Date },
  termsAcceptedAt: { type: Date },
  termsVersion: { type: String, default: '' },
  privacyAcceptedAt: { type: Date },
  privacyVersion: { type: String, default: '' },
  marketingOptIn: { type: Boolean, default: false },
  deletionRequestedAt: { type: Date },
  deletionScheduledAt: { type: Date },
  deletionReason: { type: String, default: '', maxlength: 300 },
  deletedAt: { type: Date },
}, { timestamps: true });

userSchema.index({ phone: 1 }, { unique: true, sparse: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
