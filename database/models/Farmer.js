/**
 * AgroPoint – Farmer Profile Model
 */
const mongoose = require('mongoose');

const farmerSchema = new mongoose.Schema({
  userId:           { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  yearsOfExperience:{ type: Number, default: 0, min: 0 },
  experienceStars:  { type: Number, default: 1, min: 1, max: 5 },
  farmType:         { type: String, enum: ['crops','organic','dairy','mixed','horticulture','others'], default: 'mixed' },
  bio:              { type: String, maxlength: 500 },
  profilePhoto:     { type: String },
  rating:           { type: Number, default: 0, min: 0, max: 5 },
  totalReviews:     { type: Number, default: 0 },
  totalRevenue:     { type: Number, default: 0 },
  totalOrders:      { type: Number, default: 0 },
  isVerified:       { type: Boolean, default: false },
  badges:           [{ type: String }],
}, { timestamps: true });

// Auto-calculate experience stars
farmerSchema.pre('save', function(next) {
  const y = this.yearsOfExperience;
  if (y <= 3)       this.experienceStars = 1;
  else if (y <= 7)  this.experienceStars = 2;
  else if (y <= 12) this.experienceStars = 3;
  else if (y <= 19) this.experienceStars = 4;
  else              this.experienceStars = 5;
  next();
});

farmerSchema.virtual('farmerId').get(function farmerIdGetter() {
  return String(this._id);
});

farmerSchema.set('toJSON', { virtuals: true });
farmerSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Farmer', farmerSchema);
