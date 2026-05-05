/**
 * AgroPoint – Environment Configuration
 */
require('dotenv').config();

module.exports = {
  PORT:           process.env.PORT           || 5000,
  MONGO_URI:      process.env.MONGO_URI      || 'mongodb://localhost:27017/agropoint',
  JWT_SECRET:     process.env.JWT_SECRET     || 'agropoint_super_secret_key_change_in_prod',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  NODE_ENV:       process.env.NODE_ENV       || 'development',
  EMAIL_HOST:     process.env.EMAIL_HOST     || 'smtp.gmail.com',
  EMAIL_PORT:     process.env.EMAIL_PORT     || 587,
  EMAIL_USER:     process.env.EMAIL_USER     || '',
  EMAIL_PASS:     process.env.EMAIL_PASS     || '',
  FRONTEND_URL:   process.env.FRONTEND_URL   || 'http://localhost:3000',
  RAZORPAY_KEY:   process.env.RAZORPAY_KEY   || '',
  RAZORPAY_SECRET:process.env.RAZORPAY_SECRET|| '',
};
