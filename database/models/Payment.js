const mongoose = require('mongoose');

const splitPaymentSchema = new mongoose.Schema({
  farmerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  farmerName: { type: String, trim: true },
  amount: { type: Number, default: 0, min: 0 },
  itemSubtotal: { type: Number, default: 0, min: 0 },
  deliveryShare: { type: Number, default: 0, min: 0 },
  releaseStatus: { type: String, enum: ['held', 'released', 'pending_cod_collection'], default: 'held' },
  releasedAt: { type: Date },
}, { _id: false });

const paymentSchema = new mongoose.Schema({
  paymentId: { type: String, unique: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  rentalOrderId: { type: mongoose.Schema.Types.ObjectId, ref: 'RentalOrder' },
  amount: { type: Number, required: true, min: 0 },
  currency: { type: String, default: 'INR' },
  method: { type: String, enum: ['upi', 'card', 'netbanking', 'wallet', 'cod'], required: true },
  status: { type: String, enum: ['created', 'paid', 'pending', 'failed', 'cancelled', 'refunded'], default: 'created' },
  transactionId: { type: String, trim: true },
  gateway: { type: String, trim: true },
  gatewayReference: { type: String, trim: true },
  splitPayments: [splitPaymentSchema],
  refund: {
    refundId: { type: String, trim: true },
    amount: { type: Number, min: 0 },
    reason: { type: String, trim: true },
    refundedAt: { type: Date },
  },
  invoiceNumber: { type: String, trim: true, index: true },
  invoiceIssuedAt: { type: Date },
  notes: { type: String, trim: true },
  metadata: { type: mongoose.Schema.Types.Mixed },
}, { timestamps: true });

paymentSchema.pre('validate', function(next) {
  const uniquePart = new mongoose.Types.ObjectId().toString().slice(-8).toUpperCase();
  if (!this.paymentId) this.paymentId = `PAY-${uniquePart}`;
  if (!this.invoiceNumber) this.invoiceNumber = `INV-${uniquePart}`;
  if (!this.invoiceIssuedAt) this.invoiceIssuedAt = new Date();
  next();
});

module.exports = mongoose.model('Payment', paymentSchema);
