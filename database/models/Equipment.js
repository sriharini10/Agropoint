/**
 * AgroPoint – Equipment Rental Model
 */
const mongoose = require('mongoose');

const equipmentSchema = new mongoose.Schema({
  ownerFarmerId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:              { type: String, required: true },
  category:          { type: String, enum: ['machine','tool','irrigation','storage','transport','others'], required: true },
  rentalPricePerHour:{ type: Number, default: 0 },
  rentalPricePerDay: { type: Number, required: true },
  securityDeposit:   { type: Number, default: 0 },
  description:       { type: String },
  images:            [{ type: String }],
  availabilityStatus:{ type: String, enum: ['available','rented','maintenance'], default: 'available' },
  availableFrom:     { type: Date },
  availableTo:       { type: Date },
  location:          { city: String, state: String, lat: Number, lng: Number },
  rentalRequests:    [{ type: mongoose.Schema.Types.ObjectId, ref: 'RentalOrder' }],
}, { timestamps: true });

module.exports = mongoose.model('Equipment', equipmentSchema);
