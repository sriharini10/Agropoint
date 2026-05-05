const Review = require('../../../../database/models/Review');
const Order = require('../../../../database/models/Order');
const Product = require('../../../../database/models/Product');
const Farmer = require('../../../../database/models/Farmer');
const { createNotification, notifyTypes } = require('../../../utils/notificationService');

const sameId = (a, b) => String(a) === String(b);

const buildReviewFilter = (query = {}) => {
  const filter = {};
  if (query.productId) filter.productId = query.productId;
  if (query.orderId) filter.orderId = query.orderId;
  if (query.farmerId) filter.farmerId = query.farmerId;
  if (query.consumerId) filter.consumerId = query.consumerId;
  return filter;
};

const recomputeProductRating = async (productId) => {
  if (!productId) return;
  const reviews = await Review.find({ productId }).select('rating');
  const totalReviews = reviews.length;
  const rating = totalReviews
    ? reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / totalReviews
    : 0;

  await Product.findByIdAndUpdate(productId, {
    rating: Number(rating.toFixed(1)),
    totalReviews,
  });
};

const recomputeFarmerRating = async (farmerId) => {
  if (!farmerId) return;
  const reviews = await Review.find({ farmerId }).select('rating');
  const totalReviews = reviews.length;
  const rating = totalReviews
    ? reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / totalReviews
    : 0;

  await Farmer.findOneAndUpdate(
    { userId: farmerId },
    {
      rating: Number(rating.toFixed(1)),
      totalReviews,
    },
    { new: true },
  );
};

const serializeReview = (review) => ({
  _id: review._id,
  reviewId: String(review._id),
  farmerId: review.farmerId,
  consumerId: review.consumerId,
  productId: review.productId,
  orderId: review.orderId,
  rating: review.rating,
  comment: review.comment || '',
  images: review.images || [],
  createdAt: review.createdAt,
  updatedAt: review.updatedAt,
});

exports.getAll = async (userId, query = {}) => {
  const filter = buildReviewFilter(query);
  const reviews = await Review.find(filter)
    .populate('consumerId', 'name')
    .populate('productId', 'name')
    .sort({ createdAt: -1 })
    .limit(50);

  return reviews.map((review) => ({
    ...serializeReview(review),
    consumerName: review.consumerId?.name || 'Consumer',
    productName: review.productId?.name || 'Product',
    isMine: sameId(review.consumerId?._id || review.consumerId, userId),
  }));
};

exports.getById = async (id, userId) => {
  const review = await Review.findById(id)
    .populate('consumerId', 'name')
    .populate('productId', 'name');
  if (!review) throw Object.assign(new Error('Review not found'), { statusCode: 404 });
  return {
    ...serializeReview(review),
    consumerName: review.consumerId?.name || 'Consumer',
    productName: review.productId?.name || 'Product',
    isMine: sameId(review.consumerId?._id || review.consumerId, userId),
  };
};

exports.create = async (userId, data = {}) => {
  const rating = Number(data.rating);
  if (!rating || rating < 1 || rating > 5) {
    throw Object.assign(new Error('Rating must be between 1 and 5'), { statusCode: 400 });
  }
  if (!data.orderId || !data.productId) {
    throw Object.assign(new Error('Order and product are required for a review'), { statusCode: 400 });
  }

  const order = await Order.findById(data.orderId);
  if (!order) throw Object.assign(new Error('Order not found'), { statusCode: 404 });
  if (!sameId(order.consumerId, userId)) {
    throw Object.assign(new Error('Only the buyer can review this order'), { statusCode: 403 });
  }
  if (order.status !== 'delivered') {
    throw Object.assign(new Error('Reviews are allowed only after delivery'), { statusCode: 400 });
  }

  const orderItem = order.items.find((item) => sameId(item.productId, data.productId));
  if (!orderItem) {
    throw Object.assign(new Error('That product is not part of this order'), { statusCode: 400 });
  }

  const existing = await Review.findOne({
    consumerId: userId,
    orderId: data.orderId,
    productId: data.productId,
  });
  if (existing) {
    throw Object.assign(new Error('You have already reviewed this product for this order'), { statusCode: 409 });
  }

  const review = await Review.create({
    farmerId: orderItem.farmerId,
    consumerId: userId,
    productId: data.productId,
    orderId: data.orderId,
    rating,
    comment: String(data.comment || '').trim(),
    images: Array.isArray(data.images) ? data.images : [],
  });

  await Promise.all([
    recomputeProductRating(data.productId),
    recomputeFarmerRating(orderItem.farmerId),
    createNotification({
      userId: orderItem.farmerId,
      title: 'New product review',
      message: `A consumer left a ${rating}-star review on one of your delivered products.`,
      type: notifyTypes.REVIEW,
      link: '/frontend/modules/order/pages/farmer-orders.html',
    }),
  ]);

  return serializeReview(review);
};

exports.update = async (id, userId, data = {}) => {
  const review = await Review.findById(id);
  if (!review) throw Object.assign(new Error('Review not found'), { statusCode: 404 });
  if (!sameId(review.consumerId, userId)) {
    throw Object.assign(new Error('Only the reviewer can edit this review'), { statusCode: 403 });
  }

  if (data.rating !== undefined) {
    const rating = Number(data.rating);
    if (!rating || rating < 1 || rating > 5) {
      throw Object.assign(new Error('Rating must be between 1 and 5'), { statusCode: 400 });
    }
    review.rating = rating;
  }
  if (data.comment !== undefined) review.comment = String(data.comment || '').trim();
  await review.save();

  await Promise.all([
    recomputeProductRating(review.productId),
    recomputeFarmerRating(review.farmerId),
  ]);

  return serializeReview(review);
};

exports.remove = async (id, userId) => {
  const review = await Review.findById(id);
  if (!review) throw Object.assign(new Error('Review not found'), { statusCode: 404 });
  if (!sameId(review.consumerId, userId)) {
    throw Object.assign(new Error('Only the reviewer can delete this review'), { statusCode: 403 });
  }

  const productId = review.productId;
  const farmerId = review.farmerId;
  await Review.findByIdAndDelete(id);
  await Promise.all([
    recomputeProductRating(productId),
    recomputeFarmerRating(farmerId),
  ]);
};
