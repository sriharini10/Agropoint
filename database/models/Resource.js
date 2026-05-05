/**
 * AgroPoint – Resource Sharing Model
 */
const mongoose = require('mongoose');
const resourceSchema = new mongoose.Schema({
  ownerFarmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:          { type: String, required: true },
  category:      { type: String, enum: ['seeds','fertilizer','tool','pesticide','manure','others'], required: true },
  quantity:      { type: Number, required: true },
  unit:          { type: String, default: 'kg' },
  shareType:     { type: String, enum: ['free','paid','exchange'], default: 'free' },
  price:         { type: Number, default: 0 },
  description:   { type: String },
  location:      { city: String, state: String },
  isAvailable:   { type: Boolean, default: true },
}, { timestamps: true });
module.exports = mongoose.model('Resource', resourceSchema);
