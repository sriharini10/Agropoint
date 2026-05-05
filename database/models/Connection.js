/**
 * AgroPoint – Farmer Network Connection Model
 */
const mongoose = require('mongoose');
const connectionSchema = new mongoose.Schema({
  senderFarmerId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiverFarmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending','accepted','rejected'], default: 'pending' },
  message: { type: String },
}, { timestamps: true });
connectionSchema.index({ senderFarmerId: 1, receiverFarmerId: 1 }, { unique: true });
module.exports = mongoose.model('Connection', connectionSchema);
