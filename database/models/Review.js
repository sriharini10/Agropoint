/**
 * AgroPoint – Review & Rating Model
 */
const mongoose = require('mongoose');
const reviewSchema = new mongoose.Schema({
  farmerId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  consumerId:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  productId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  orderId:     { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  rating:      { type: Number, required: true, min: 1, max: 5 },
  comment:     { type: String, maxlength: 500 },
  images:      [{ type: String }],
}, { timestamps: true });
module.exports = mongoose.model('Review', reviewSchema);
