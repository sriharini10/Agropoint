/**
 * AgroPoint – Equipment Rental Order Model
 */
const mongoose = require('mongoose');
const rentalOrderSchema = new mongoose.Schema({
  equipmentId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Equipment', required: true },
  renterFarmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  ownerFarmerId:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  startDate:      { type: Date, required: true },
  endDate:        { type: Date, required: true },
  totalDays:      { type: Number },
  totalAmount:    { type: Number },
  status: { type: String, enum: ['requested','approved','rejected','in_use','completed','cancelled'], default: 'requested' },
  paymentStatus:  { type: String, enum: ['pending','paid','refunded'], default: 'pending' },
  notes:          { type: String },
}, { timestamps: true });
module.exports = mongoose.model('RentalOrder', rentalOrderSchema);
