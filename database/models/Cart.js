/**
 * AgroPoint – Cart Model
 */
const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  productId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  farmerId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  farmerName: { type: String },
  name:       { type: String },
  price:      { type: Number },
  unit:       { type: String },
  quantity:   { type: Number, default: 1, min: 1 },
  isOrganic:  { type: Boolean, default: false },
  maxStock:   { type: Number },
});

const cartSchema = new mongoose.Schema({
  userId:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  items:        [cartItemSchema],
  totalAmount:  { type: Number, default: 0 },
  updatedAt:    { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('Cart', cartSchema);
