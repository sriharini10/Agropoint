/**
 * AgroPoint – Email Service (Nodemailer)
 */
const nodemailer = require('nodemailer');
const { EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASS } = require('../config/env');

const transporter = nodemailer.createTransport({
  host: EMAIL_HOST, port: EMAIL_PORT,
  auth: { user: EMAIL_USER, pass: EMAIL_PASS },
});

const sendEmail = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({ from: `"AgroPoint 🌾" <${EMAIL_USER}>`, to, subject, html });
    console.log(`📧 Email sent to ${to}`);
  } catch (err) {
    console.error('Email error:', err.message);
  }
};

const emailTemplates = {
  welcome: (name) => ({
    subject: 'Welcome to AgroPoint! 🌾',
    html: `<h2>Welcome, ${name}!</h2><p>Your AgroPoint account is ready. Start connecting with farmers and consumers today.</p>`,
  }),
  orderConfirmed: (orderId, productName) => ({
    subject: `Order Confirmed – ${orderId}`,
    html: `<h2>Order Confirmed!</h2><p>Your order for <strong>${productName}</strong> has been confirmed.</p>`,
  }),
  demandAlert: (cropName, location) => ({
    subject: `🔥 High Demand Alert – ${cropName}`,
    html: `<h2>Demand Alert!</h2><p>High demand for <strong>${cropName}</strong> in <strong>${location}</strong>. Update your stock now!</p>`,
  }),
};

module.exports = { sendEmail, emailTemplates };
