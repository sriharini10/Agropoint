const Payment = require('../../../../database/models/Payment');
const RentalOrder = require('../../../../database/models/RentalOrder');
const User = require('../../../../database/models/User');
const Order = require('../../../../database/models/Order');
const orderService = require('../../order/services/orderService');
const { createNotification, notifyTypes } = require('../../../utils/notificationService');

const allowedMethods = ['upi', 'card', 'netbanking', 'wallet', 'cod'];
const customerScopes = new Set(['all', 'paid', 'pending', 'refunded', 'cancelled']);

const sameId = (a, b) => String(a) === String(b);

const inferGateway = (method) => {
  if (method === 'upi') return 'PhonePe';
  if (['card', 'netbanking', 'wallet'].includes(method)) return 'Razorpay';
  return 'Cash on Delivery';
};

const buildTransactionId = (method) =>
  `${method.toUpperCase()}-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

const buildGatewayReference = () => `GW-${Date.now().toString().slice(-8)}`;

const ensureMethod = (method) => {
  const normalized = String(method || '').toLowerCase();
  if (!allowedMethods.includes(normalized)) {
    throw Object.assign(new Error('Unsupported payment method'), { statusCode: 400 });
  }
  return normalized;
};

const toInvoiceLinesFromOrder = (order) => order.items.map((item) => ({
  name: item.name,
  quantity: item.quantity,
  unit: item.unit,
  rate: item.price,
  subtotal: item.subtotal,
}));

const toInvoiceLinesFromRental = (rental) => [{
  name: 'Equipment rental',
  quantity: rental.totalDays || 1,
  unit: 'day',
  rate: Number(rental.totalAmount || 0) / Math.max(rental.totalDays || 1, 1),
  subtotal: rental.totalAmount || 0,
}];

const buildPaymentInvoice = ({ payment, order, rentalOrder, user }) => ({
  invoiceNumber: payment.invoiceNumber,
  issuedAt: payment.invoiceIssuedAt,
  paymentId: payment.paymentId,
  transactionId: payment.transactionId,
  customer: {
    name: user?.name || 'AgroPoint User',
    email: user?.email || '',
  },
  billingType: order ? 'marketplace_order' : 'equipment_rental',
  amount: payment.amount,
  method: payment.method,
  status: payment.status,
  lines: order ? toInvoiceLinesFromOrder(order) : toInvoiceLinesFromRental(rentalOrder),
});

const serializePayment = ({ payment, order, rentalOrder, user }) => ({
  id: payment._id,
  paymentId: payment.paymentId,
  userId: payment.userId,
  orderId: payment.orderId,
  rentalOrderId: payment.rentalOrderId,
  amount: payment.amount,
  method: payment.method,
  status: payment.status,
  transactionId: payment.transactionId,
  gateway: payment.gateway,
  gatewayReference: payment.gatewayReference,
  splitPayments: payment.splitPayments || [],
  refund: payment.refund,
  invoiceNumber: payment.invoiceNumber,
  invoiceIssuedAt: payment.invoiceIssuedAt,
  createdAt: payment.createdAt,
  updatedAt: payment.updatedAt,
  invoice: buildPaymentInvoice({ payment, order, rentalOrder, user }),
});

const buildSplitPayments = async (order) => {
  const farmerTotals = new Map();
  const itemSubtotal = order.items.reduce((sum, item) => sum + Number(item.subtotal || 0), 0) || 1;

  order.items.forEach((item) => {
    const key = String(item.farmerId);
    const existing = farmerTotals.get(key) || {
      farmerId: item.farmerId,
      farmerName: '',
      itemSubtotal: 0,
      deliveryShare: 0,
      amount: 0,
      releaseStatus: order.paymentMethod === 'cod' ? 'pending_cod_collection' : 'held',
    };
    existing.itemSubtotal += Number(item.subtotal || 0);
    farmerTotals.set(key, existing);
  });

  const farmerIds = [...farmerTotals.keys()];
  const farmers = await User.find({ _id: { $in: farmerIds } }).select('name');
  const farmerNameMap = new Map(farmers.map((farmer) => [String(farmer._id), farmer.name]));

  return [...farmerTotals.values()].map((entry) => {
    const deliveryShare = Number((((entry.itemSubtotal / itemSubtotal) * order.deliveryCharge) || 0).toFixed(2));
    const amount = Number((entry.itemSubtotal + deliveryShare).toFixed(2));
    return {
      ...entry,
      farmerName: farmerNameMap.get(String(entry.farmerId)) || 'Farmer',
      deliveryShare,
      amount,
    };
  });
};

const notifyPaymentStakeholders = async ({ payment, order, rentalOrder }) => {
  if (order) {
    await Promise.all((payment.splitPayments || []).map((split) => createNotification({
      userId: split.farmerId,
      title: 'Order payment initiated',
      message: `A ${payment.method.toUpperCase()} payment for Rs.${payment.amount.toLocaleString('en-IN')} is linked to a new order.`,
      type: notifyTypes.ORDER_UPDATE,
      link: '/frontend/modules/order/pages/farmer-orders.html',
    })));
  }

  if (rentalOrder) {
    await createNotification({
      userId: rentalOrder.ownerFarmerId,
      title: 'Rental payment updated',
      message: `Rental payment is ${payment.status} for your equipment request.`,
      type: notifyTypes.RENTAL_REQUEST,
      link: '/frontend/modules/equipment/pages/my-equipment.html',
    });
  }
};

const canAccessPayment = (payment, userId) =>
  sameId(payment.userId, userId) || (payment.splitPayments || []).some((split) => sameId(split.farmerId, userId));

exports.getAll = async (userId, query = {}) => {
  const scope = customerScopes.has(query.scope) ? query.scope : 'all';
  const filters = {
    $or: [{ userId }, { 'splitPayments.farmerId': userId }],
  };
  if (scope !== 'all') filters.status = scope;

  return Payment.find(filters).sort({ createdAt: -1 }).limit(50).lean();
};

exports.getById = async (id, userId) => {
  const payment = await Payment.findOne({ $or: [{ _id: id }, { paymentId: id }] });
  if (!payment) throw Object.assign(new Error('Payment not found'), { statusCode: 404 });
  if (!canAccessPayment(payment, userId)) {
    throw Object.assign(new Error('Access denied'), { statusCode: 403 });
  }

  const [order, rentalOrder, user] = await Promise.all([
    payment.orderId ? Order.findById(payment.orderId) : null,
    payment.rentalOrderId ? RentalOrder.findById(payment.rentalOrderId) : null,
    User.findById(payment.userId).select('name email'),
  ]);

  return serializePayment({ payment, order, rentalOrder, user });
};

exports.create = async (userId, data = {}) => {
  const method = ensureMethod(data.method || data.paymentMethod || 'cod');
  const user = await User.findById(userId).select('name email');
  if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });

  let order = null;
  let rentalOrder = null;

  if (data.rentalOrderId) {
    rentalOrder = await RentalOrder.findById(data.rentalOrderId);
    if (!rentalOrder) throw Object.assign(new Error('Rental order not found'), { statusCode: 404 });
    if (!sameId(rentalOrder.renterFarmerId, userId)) {
      throw Object.assign(new Error('Only the renter can pay for this rental request'), { statusCode: 403 });
    }
    rentalOrder.paymentStatus = method === 'cod' ? 'pending' : 'paid';
    await rentalOrder.save();
  } else {
    order = await orderService.createOrderFromCart(userId, {
      paymentMethod: method,
      paymentStatus: method === 'cod' ? 'pending' : 'paid',
      deliveryAddress: data.deliveryAddress,
      notes: data.notes,
    });
  }

  const splitPayments = order ? await buildSplitPayments(order) : [];
  const payment = await Payment.create({
    userId,
    orderId: order?._id,
    rentalOrderId: rentalOrder?._id,
    amount: order?.totalAmount || rentalOrder?.totalAmount || 0,
    method,
    status: method === 'cod' ? 'pending' : 'paid',
    transactionId: buildTransactionId(method),
    gateway: inferGateway(method),
    gatewayReference: buildGatewayReference(),
    splitPayments,
    notes: data.notes || '',
    metadata: {
      deliveryAddress: order?.deliveryAddress || null,
      source: order ? 'checkout' : 'rental',
    },
  });

  await notifyPaymentStakeholders({ payment, order, rentalOrder });
  return serializePayment({ payment, order, rentalOrder, user });
};

exports.update = async (id, userId, data = {}) => {
  const payment = await Payment.findOne({ $or: [{ _id: id }, { paymentId: id }] });
  if (!payment) throw Object.assign(new Error('Payment not found'), { statusCode: 404 });
  if (!sameId(payment.userId, userId)) {
    throw Object.assign(new Error('Only the paying user can update this payment'), { statusCode: 403 });
  }

  if (data.status) {
    const nextStatus = String(data.status).toLowerCase();
    if (!['paid', 'cancelled', 'refunded', 'failed', 'pending'].includes(nextStatus)) {
      throw Object.assign(new Error('Unsupported payment status'), { statusCode: 400 });
    }
    payment.status = nextStatus;
  }

  if (data.refundAmount || data.status === 'refunded') {
    payment.status = 'refunded';
    payment.refund = {
      refundId: `RF-${Date.now().toString().slice(-8)}`,
      amount: Number(data.refundAmount || payment.amount),
      reason: data.refundReason || 'Refund requested',
      refundedAt: new Date(),
    };
    if (payment.orderId) {
      await Order.findByIdAndUpdate(payment.orderId, { paymentStatus: 'refunded', status: 'cancelled' });
    }
    if (payment.rentalOrderId) {
      await RentalOrder.findByIdAndUpdate(payment.rentalOrderId, { paymentStatus: 'refunded', status: 'cancelled' });
    }
  }

  if (payment.orderId && data.status === 'paid') {
    await Order.findByIdAndUpdate(payment.orderId, { paymentStatus: 'paid', paymentMethod: payment.method });
  }
  if (payment.rentalOrderId && data.status === 'paid') {
    await RentalOrder.findByIdAndUpdate(payment.rentalOrderId, { paymentStatus: 'paid' });
  }

  await payment.save();

  const [order, rentalOrder, user] = await Promise.all([
    payment.orderId ? Order.findById(payment.orderId) : null,
    payment.rentalOrderId ? RentalOrder.findById(payment.rentalOrderId) : null,
    User.findById(payment.userId).select('name email'),
  ]);

  return serializePayment({ payment, order, rentalOrder, user });
};

exports.remove = async (id, userId) => {
  const payment = await Payment.findOne({ $or: [{ _id: id }, { paymentId: id }] });
  if (!payment) throw Object.assign(new Error('Payment not found'), { statusCode: 404 });
  if (!sameId(payment.userId, userId)) {
    throw Object.assign(new Error('Only the paying user can cancel this payment'), { statusCode: 403 });
  }

  payment.status = 'cancelled';
  await payment.save();

  if (payment.orderId) {
    await Order.findByIdAndUpdate(payment.orderId, { status: 'cancelled' });
  }
  if (payment.rentalOrderId) {
    await RentalOrder.findByIdAndUpdate(payment.rentalOrderId, { status: 'cancelled' });
  }
};
