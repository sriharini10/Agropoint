/**
 * AgroPoint – Consumer Profile Model
 */
const mongoose = require('mongoose');

const consumerSchema = new mongoose.Schema({
  userId:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  preferences:   [{ type: String }],  // e.g. ['organic', 'local', 'vegetables']
  savedFarmers:  [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  address: {
    label:   { type: String },
    address: { type: String },
    city:    { type: String },
    state:   { type: String },
    pincode: { type: String },
  },
  wishlist:      [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  deliveryAddresses: [{
    label:   { type: String },
    address: { type: String },
    city:    { type: String },
    pincode: { type: String },
    isDefault: { type: Boolean, default: false },
  }],
}, { timestamps: true });

consumerSchema.virtual('consumerId').get(function consumerIdGetter() {
  return String(this._id);
});

consumerSchema.set('toJSON', { virtuals: true });
consumerSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Consumer', consumerSchema);
