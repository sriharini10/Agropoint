/**
 * AgroPoint – User Model (Mongoose)
 * Central model for Farmer and Consumer (same email, multi-role)
 */
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:     { type: String, required: [true,'Name is required'], trim: true },
  email:    { type: String, required: [true,'Email is required'], unique: true, lowercase: true, trim: true,
              match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email'] },
  phone:    { type: String, required: [true,'Phone is required'], match: [/^[6-9]\d{9}$/, 'Invalid phone'] },
  password: { type: String, required: [true,'Password is required'], minlength: 6, select: false },
  roles:    { type: [String], enum: ['farmer','consumer'], default: ['consumer'] },
  activeRole: { type: String, enum: ['farmer','consumer'], default: 'consumer' },
  location: {
    city:    { type: String, required: true },
    state:   { type: String },
    pincode: { type: String },
    lat:     { type: Number },
    lng:     { type: Number },
  },
  preferredLanguage: { type: String, enum: ['en','ta'], default: 'en' },
  region:       { type: String, default: 'IN' },
  isVerified:   { type: Boolean, default: false },
  isActive:     { type: Boolean, default: true },
  lastLogin:    { type: Date },
  profilePhoto: { type: String },
}, { timestamps: true });

// Hash password before save
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Remove sensitive data from response
userSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
