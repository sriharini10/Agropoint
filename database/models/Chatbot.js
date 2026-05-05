const mongoose = require('mongoose');

const chatbotSchema = new mongoose.Schema({
  chatbotId: { type: String, unique: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  role: { type: String, enum: ['farmer', 'consumer'], required: true },
  query: { type: String, required: true, trim: true },
  response: { type: String, required: true, trim: true },
  lang: { type: String, enum: ['en', 'ta'], default: 'en' },
  intent: { type: String, default: 'general' },
  quickReplies: [{ type: String }],
}, { timestamps: true });

chatbotSchema.pre('validate', function(next) {
  if (!this.chatbotId) this.chatbotId = `agrobot_${new mongoose.Types.ObjectId().toString()}`;
  next();
});

module.exports = mongoose.model('Chatbot', chatbotSchema);
