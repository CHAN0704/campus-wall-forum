const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  author:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:    { type: String, required: true, trim: true, maxlength: 100 },
  content:  { type: String, required: true, maxlength: 5000 },
  category: {
    type: String,
    enum: ['confess', 'lost', 'buddy', 'notice', 'study', 'life', 'other'],
    default: 'other'
  },
  images:   [{ type: String }],
  tags:     [{ type: String, maxlength: 20 }],
  anonymous: { type: Boolean, default: false },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  auditStatus: {
    type: String,
    enum: ['auto_passed', 'pending', 'rejected', 'ai_reviewing'],
    default: 'pending'
  },
  rejectReason: { type: String, default: '' },
  aiScore: { type: Number, default: 0 },
  riskLevel: { type: String, enum: ['low', 'medium', 'high'], default: 'low' },
  postReviewRequired: { type: Boolean, default: false },
  isVisible: { type: Boolean, default: true },
  autoReleasedAt: { type: Date },
  pinned:   { type: Boolean, default: false },
  likes:    [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  saves:    [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  viewCount:   { type: Number, default: 0 },
  commentCount: { type: Number, default: 0 },
  hotScore: { type: Number, default: 0 },
  reports:  [{ user: mongoose.Schema.Types.ObjectId, reason: String, time: Date }],
}, { timestamps: true });

postSchema.index({ status: 1, createdAt: -1 });
postSchema.index({ hotScore: -1 });
postSchema.index({ category: 1, status: 1 });
postSchema.index({ title: 'text', content: 'text', tags: 'text' });

postSchema.methods.calcHotScore = function () {
  const age = (Date.now() - this.createdAt) / 3600000;
  this.hotScore = (this.likes.length * 3 + this.commentCount * 2 + this.viewCount * 0.1) / Math.pow(age + 2, 1.5);
};

module.exports = mongoose.model('Post', postSchema);
