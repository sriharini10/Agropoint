/**
 * AgroPoint - Demand Signal Model
 */
const mongoose = require('mongoose');

const demandSignalSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  signalType: { type: String, enum: ['search', 'wishlist'], required: true },
  source: { type: String, default: 'app' },
  queryText: { type: String, trim: true },
  cropName: { type: String, required: true, trim: true },
  normalizedCrop: { type: String, required: true, trim: true, index: true },
  isOrganic: { type: Boolean, default: false },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  city: { type: String, trim: true, index: true },
  state: { type: String, trim: true },
}, { timestamps: true });

demandSignalSchema.index({ normalizedCrop: 1, city: 1, createdAt: -1 });
demandSignalSchema.index({ userId: 1, signalType: 1, normalizedCrop: 1, createdAt: -1 });

module.exports = mongoose.model('DemandSignal', demandSignalSchema);
