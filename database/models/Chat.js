/**
 * AgroPoint – Chat Message Model
 */
const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema({
  conversationId: { type: String, required: true, index: true },
  senderId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message:    { type: String, required: true, maxlength: 2000 },
  type:       { type: String, enum: ['text','image','file'], default: 'text' },
  isRead:     { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Chat', chatSchema);
