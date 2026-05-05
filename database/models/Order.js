/**
 * AgroPoint – Order Model
 */
const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  productId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  farmerId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name:       String,
  nameTa:     String,
  price:      Number,
  quantity:   Number,
  unit:       String,
  isOrganic:  Boolean,
  subtotal:   Number,
});

const orderSchema = new mongoose.Schema({
  consumerId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items:           [orderItemSchema],
  totalAmount:     { type: Number, required: true },
  deliveryCharge:  { type: Number, default: 0 },
  status:          { type: String, enum: ['pending','confirmed','packed','shipped','delivered','cancelled'], default: 'pending' },
  paymentMethod:   { type: String, enum: ['upi','card','netbanking','wallet','cod'], default: 'cod' },
  paymentStatus:   { type: String, enum: ['pending','paid','refunded'], default: 'pending' },
  deliveryAddress: { address: String, city: String, state: String, pincode: String },
  notes:           { type: String },
  estimatedDelivery: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
