const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  post:      { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true },
  author:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content:   { type: String, required: true, maxlength: 1000 },
  anonymous: { type: Boolean, default: false },
  likes:     [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  parent:    { type: mongoose.Schema.Types.ObjectId, ref: 'Comment', default: null },
  replyTo:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  status:    { type: String, enum: ['active', 'deleted'], default: 'active' },
}, { timestamps: true });

commentSchema.index({ post: 1, createdAt: 1 });

module.exports = mongoose.model('Comment', commentSchema);
