const mongoose = require('mongoose');

const authSessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  tokenVersion: { type: Number, default: 0 },
  deviceName: { type: String, default: '未知设备', trim: true },
  userAgent: { type: String, default: '' },
  ip: { type: String, default: '' },
  firstSeenAt: { type: Date, default: Date.now },
  lastSeenAt: { type: Date, default: Date.now },
  revokedAt: { type: Date },
  revokedReason: { type: String, default: '' },
}, { timestamps: true });

authSessionSchema.index({ user: 1, revokedAt: 1, lastSeenAt: -1 });

module.exports = mongoose.model('AuthSession', authSessionSchema);
