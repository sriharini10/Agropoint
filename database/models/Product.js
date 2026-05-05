/**
 * AgroPoint – Product Model
 */
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  farmerId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:        { type: String, required: true, trim: true },
  nameTa:      { type: String, trim: true },  // Tamil name for multilingual search
  category:    { type: String, enum: ['grains','vegetables','fruits','dairy','pulses','spices','others'], required: true },
  price:       { type: Number, required: true, min: 0 },
  costPrice:   { type: Number, min: 0, default: null },
  unit:        { type: String, enum: ['kg','ton','piece','dozen','litre'], default: 'kg' },
  stock:       { type: Number, required: true, min: 0 },
  isOrganic:   { type: Boolean, default: false },
  description: { type: String, maxlength: 1000 },
  images:      [{ type: String }],
  location:    { city: String, state: String, lat: Number, lng: Number },
  rating:      { type: Number, default: 0, min: 0, max: 5 },
  totalReviews:{ type: Number, default: 0, min: 0 },
  totalSales:  { type: Number, default: 0 },
  isActive:    { type: Boolean, default: true },
  searchTags:  [{ type: String }],  // for multilingual search indexing
}, { timestamps: true });

productSchema.index({ name: 'text', nameTa: 'text', searchTags: 'text' });
productSchema.index({ 'location.lat': 1, 'location.lng': 1 });

module.exports = mongoose.model('Product', productSchema);
