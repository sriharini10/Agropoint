/**
 * AgroPoint – Order Service
 * TODO: Implement business logic
 */
const Order = require('../../../../database/models/Order');
const Cart = require('../../../../database/models/Cart');
const Product = require('../../../../database/models/Product');
const User = require('../../../../database/models/User');
const Payment = require('../../../../database/models/Payment');
const Review = require('../../../../database/models/Review');
const { createNotification, notifyTypes } = require('../../../utils/notificationService');

const sameId = (a, b) => String(a) === String(b);

const notifyFarmersAboutOrder = async (order) => {
  const farmerIds = [...new Set(order.items.map((item) => String(item.farmerId)).filter(Boolean))];
  await Promise.all(farmerIds.map((farmerId) => createNotification({
    userId: farmerId,
    title: 'New order received',
    message: `A new order has been placed for ${order.items.length} item(s). Review it in Farmer Orders.`,
    type: notifyTypes.ORDER_UPDATE,
    link: '/frontend/modules/order/pages/farmer-orders.html',
  })));
};

const updateProductStockFromCart = async (cartItems = []) => {
  const items = [];

  for (const cartItem of cartItems) {
    const product = await Product.findById(cartItem.productId);
    if (!product || !product.isActive) {
      throw Object.assign(new Error(`${cartItem.name} is no longer available`), { statusCode: 400 });
    }
    if (product.stock < cartItem.quantity) {
      throw Object.assign(new Error(`Only ${product.stock} ${product.unit} available for ${product.name}`), { statusCode: 400 });
    }

    product.stock -= cartItem.quantity;
    product.totalSales += cartItem.quantity;
    await product.save();

    items.push({
      productId: product._id,
      farmerId: product.farmerId,
      name: product.name,
      nameTa: product.nameTa || '',
      price: product.price,
      quantity: cartItem.quantity,
      unit: product.unit,
      isOrganic: product.isOrganic,
      subtotal: product.price * cartItem.quantity,
    });
  }

  return items;
};

exports.createOrderFromCart = async (userId, data = {}) => {
  const cart = await Cart.findOne({ userId });
  if (!cart || !cart.items.length) {
    throw Object.assign(new Error('Your cart is empty'), { statusCode: 400 });
  }

  const user = await User.findById(userId);
  if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });

  const items = await updateProductStockFromCart(cart.items);
  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
  const deliveryCharge = subtotal > 500 ? 0 : 40;

  const order = await Order.create({
    consumerId: userId,
    items,
    totalAmount: subtotal + deliveryCharge,
    deliveryCharge,
    paymentMethod: data.paymentMethod || 'cod',
    paymentStatus: data.paymentStatus || (data.paymentMethod && data.paymentMethod !== 'cod' ? 'paid' : 'pending'),
    deliveryAddress: {
      address: data.deliveryAddress?.address || 'AgroPoint default address',
      city: data.deliveryAddress?.city || user.location?.city || '',
      state: data.deliveryAddress?.state || user.location?.state || '',
      pincode: data.deliveryAddress?.pincode || user.location?.pincode || '',
    },
    notes: data.notes || '',
    estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
  });

  cart.items = [];
  cart.totalAmount = 0;
  await cart.save();
  await notifyFarmersAboutOrder(order);

  return order;
};

exports.getAll = async (userId) => {
  const consumerOrders = await Order.find({ consumerId: userId }).sort({ createdAt: -1 });
  if (consumerOrders.length) {
    const orderIds = consumerOrders.map((order) => order._id);
    const reviews = await Review.find({ consumerId: userId, orderId: { $in: orderIds } }).select('orderId productId rating comment');
    const reviewMap = new Map(reviews.map((review) => [`${review.orderId}:${review.productId}`, review]));

    return consumerOrders.map((order) => ({
      ...order.toObject(),
      canReview: order.status === 'delivered',
      items: order.items.map((item) => {
        const existingReview = reviewMap.get(`${order._id}:${item.productId}`);
        return {
          ...item.toObject ? item.toObject() : item,
          reviewSubmitted: !!existingReview,
          existingReview: existingReview ? {
            _id: existingReview._id,
            rating: existingReview.rating,
            comment: existingReview.comment || '',
          } : null,
        };
      }),
    }));
  }
  return Order.find({ 'items.farmerId': userId }).sort({ createdAt: -1 });
};

exports.getById = async (id) => {
  const order = await Order.findById(id);
  if (!order) throw Object.assign(new Error('Order not found'), { statusCode: 404 });
  return order;
};

exports.create = async (userId, data = {}) => {
  return exports.createOrderFromCart(userId, data);
};

exports.update = async (id, userId, data) => {
  const order = await Order.findById(id);
  if (!order) throw Object.assign(new Error('Order not found'), { statusCode: 404 });

  const userIsConsumer = sameId(order.consumerId, userId);
  const userIsFarmer = order.items.some((item) => sameId(item.farmerId, userId));
  if (!userIsConsumer && !userIsFarmer) {
    throw Object.assign(new Error('Access denied'), { statusCode: 403 });
  }

  if (data.status) {
    if (userIsFarmer) {
      const farmerAllowedStatuses = ['confirmed', 'packed', 'shipped', 'delivered', 'cancelled'];
      if (!farmerAllowedStatuses.includes(data.status)) {
        throw Object.assign(new Error('Unsupported farmer order status'), { statusCode: 400 });
      }
      const allowedTransitions = {
        pending: ['confirmed', 'cancelled'],
        confirmed: ['packed', 'cancelled'],
        packed: ['shipped'],
        shipped: ['delivered'],
      };
      const nextStatuses = allowedTransitions[order.status] || [];
      if (!nextStatuses.includes(data.status)) {
        throw Object.assign(new Error(`Order cannot move from ${order.status} to ${data.status}`), { statusCode: 400 });
      }
    } else if (userIsConsumer) {
      const consumerAllowedStatuses = ['cancelled'];
      if (!consumerAllowedStatuses.includes(data.status)) {
        throw Object.assign(new Error('Consumers can only cancel orders'), { statusCode: 400 });
      }

      if (order.status !== 'pending') {
        throw Object.assign(new Error('Only pending orders can be cancelled'), { statusCode: 400 });
      }
    }

    order.status = data.status;
  }
  if (data.paymentStatus) order.paymentStatus = data.paymentStatus;
  if (typeof data.notes === 'string') order.notes = data.notes;
  await order.save();

  if (order.status === 'delivered') {
    await Payment.updateMany(
      { orderId: order._id, status: { $in: ['paid', 'pending'] } },
      {
        $set: {
          'splitPayments.$[].releaseStatus': 'released',
          'splitPayments.$[].releasedAt': new Date(),
        },
      },
    );
  }

  if (order.status === 'cancelled' && order.paymentStatus === 'paid') {
    order.paymentStatus = 'refunded';
    await order.save();
    await Payment.updateMany(
      { orderId: order._id, status: { $in: ['paid', 'pending'] } },
      {
        $set: {
          status: 'refunded',
          refund: {
            refundId: `RF-${String(order._id).slice(-6).toUpperCase()}`,
            amount: order.totalAmount,
            reason: 'Order cancelled',
            refundedAt: new Date(),
          },
        },
      },
    );
  }

  return order;
};

exports.remove = async (id, userId) => {
  const order = await Order.findById(id);
  if (!order) throw Object.assign(new Error('Order not found'), { statusCode: 404 });
  if (!sameId(order.consumerId, userId)) {
    throw Object.assign(new Error('Only the consumer can cancel this order'), { statusCode: 403 });
  }
  order.status = 'cancelled';
  await order.save();
};

exports.getRecentForFarmer = async (farmerId) => {
  const orders = await Order.find({ 'items.farmerId': farmerId })
    .sort({ createdAt: -1 })
    .limit(25)
    .populate('consumerId', 'name phone email location');

  return orders.map((order) => {
    const farmerItems = order.items.filter((item) => sameId(item.farmerId, farmerId));
    const itemCount = farmerItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
    const totalAmount = farmerItems.reduce((sum, item) => sum + (item.subtotal || 0), 0);
    return {
      _id: order._id,
      orderId: String(order._id),
      itemName: farmerItems[0]?.name || 'Item',
      itemNameTa: farmerItems[0]?.nameTa || '',
      items: farmerItems.map((item) => ({
        productId: item.productId,
        name: item.name,
        nameTa: item.nameTa || '',
        quantity: item.quantity,
        unit: item.unit,
        price: item.price,
        subtotal: item.subtotal,
        isOrganic: item.isOrganic,
      })),
      itemCount,
      itemsCount: farmerItems.length,
      consumerName: order.consumerId?.name || 'Consumer',
      consumerPhone: order.consumerId?.phone || '',
      consumerEmail: order.consumerId?.email || '',
      consumerLocation: order.consumerId?.location || {},
      deliveryAddress: order.deliveryAddress || {},
      paymentMethod: order.paymentMethod || 'cod',
      paymentStatus: order.paymentStatus || 'pending',
      notes: order.notes || '',
      estimatedDelivery: order.estimatedDelivery,
      totalAmount,
      status: order.status,
      createdAt: order.createdAt,
    };
  });
};
