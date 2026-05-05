/**
 * AgroPoint – Farmer Service
 * TODO: Implement business logic
 */
const User = require('../../../../database/models/User');
const Farmer = require('../../../../database/models/Farmer');
const Product = require('../../../../database/models/Product');
const Order = require('../../../../database/models/Order');
const Review = require('../../../../database/models/Review');

const distanceFromLocation = (from = {}, to = {}) => {
  if (from.pincode && to.pincode && from.pincode === to.pincode) return 2;
  if (from.city && to.city && from.city.toLowerCase() === to.city.toLowerCase()) return 8;
  if (from.state && to.state && from.state.toLowerCase() === to.state.toLowerCase()) return 24;
  return 60;
};

exports.getAll = async () => {
  return User.find({ roles: 'farmer', isActive: true }).select('-password');
};

exports.getById = async (id) => {
  const user = await User.findById(id).select('-password');
  if (!user || !user.roles.includes('farmer')) {
    throw Object.assign(new Error('Farmer not found'), { statusCode: 404 });
  }
  const profile = await Farmer.findOne({ userId: id });
  const [products, reviews] = await Promise.all([
    Product.find({ farmerId: id, isActive: true }).sort({ isOrganic: -1, totalSales: -1, createdAt: -1 }).limit(12),
    Review.find({ farmerId: id })
      .populate('consumerId', 'name')
      .populate('productId', 'name')
      .sort({ createdAt: -1 })
      .limit(8),
  ]);

  const organicCount = products.filter((product) => product.isOrganic).length;
  const trustSummary = {
    yearsOfExperience: profile?.yearsOfExperience || 0,
    experienceStars: profile?.experienceStars || 1,
    customerRating: Number(profile?.rating || 0),
    totalReviews: Number(profile?.totalReviews || reviews.length || 0),
    organicProductCount: organicCount,
    organicStatus: organicCount > 0 ? 'Organic produce available' : 'Standard produce available',
    locationLabel: [user.location?.city, user.location?.state].filter(Boolean).join(', ') || 'Location not available',
    totalProducts: products.length,
    verified: !!profile?.isVerified,
  };

  return {
    ...user.toObject(),
    profile,
    trustSummary,
    products: products.map((product) => ({
      ...product.toObject(),
      farmerName: user.name,
    })),
    reviews: reviews.map((review) => ({
      _id: review._id,
      rating: review.rating,
      comment: review.comment || '',
      createdAt: review.createdAt,
      consumerName: review.consumerId?.name || 'Consumer',
      productName: review.productId?.name || 'Product',
    })),
  };
};

exports.create = async (userId, data) => {
  const existing = await Farmer.findOne({ userId });
  if (existing) return existing;
  return Farmer.create({ userId, ...data });
};

exports.update = async (id, userId, data) => {
  if (String(id) !== String(userId)) {
    throw Object.assign(new Error('Access denied'), { statusCode: 403 });
  }
  const farmer = await Farmer.findOneAndUpdate({ userId }, data, { new: true, runValidators: true });
  if (!farmer) throw Object.assign(new Error('Farmer profile not found'), { statusCode: 404 });
  return farmer;
};

exports.remove = async (id, userId) => {
  if (String(id) !== String(userId)) {
    throw Object.assign(new Error('Access denied'), { statusCode: 403 });
  }
  await Farmer.findOneAndDelete({ userId });
};

exports.getNearby = async (userId) => {
  const currentUser = await User.findById(userId);
  const farmers = await Farmer.find().populate('userId');

  return farmers
    .filter((farmer) => String(farmer.userId?._id) !== String(userId) && farmer.userId?.isActive)
    .map((farmer) => ({
      _id: farmer.userId._id,
      name: farmer.userId.name,
      location: farmer.userId.location,
      rating: farmer.rating || 0,
      totalReviews: farmer.totalReviews || 0,
      farmType: farmer.farmType,
      yearsOfExperience: farmer.yearsOfExperience || 0,
      experienceStars: farmer.experienceStars || 1,
      organicStatus: farmer.farmType === 'organic' ? 'Organic farmer' : 'Mixed / standard farming',
      verified: !!farmer.isVerified,
      distance: distanceFromLocation(currentUser?.location, farmer.userId.location),
    }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 12);
};

exports.getDashboardStats = async (userId) => {
  const products = await Product.find({ farmerId: userId, isActive: true });
  const orders = await Order.find({ 'items.farmerId': userId });

  const totalRevenue = orders.reduce((sum, order) =>
    sum + order.items
      .filter((item) => String(item.farmerId) === String(userId))
      .reduce((itemSum, item) => itemSum + item.subtotal, 0), 0);

  return {
    totalRevenue,
    totalOrders: orders.length,
    productsListed: products.length,
    organicCount: products.filter((product) => product.isOrganic).length,
  };
};

exports.getMyProfile = async (userId) => {
  const user = await User.findById(userId).select('-password');
  if (!user || !user.roles.includes('farmer')) {
    throw Object.assign(new Error('Farmer profile not found'), { statusCode: 404 });
  }

  let profile = await Farmer.findOne({ userId });
  if (!profile) {
    profile = await Farmer.create({ userId });
  }

  return {
    user,
    profile,
    farmerId: String(profile._id),
  };
};

exports.updateMyProfile = async (userId, data = {}) => {
  const user = await User.findById(userId);
  if (!user || !user.roles.includes('farmer')) {
    throw Object.assign(new Error('Farmer profile not found'), { statusCode: 404 });
  }

  const allowedProfileFields = ['yearsOfExperience', 'farmType', 'profilePhoto', 'bio'];
  const profileUpdates = allowedProfileFields.reduce((acc, field) => {
    if (data[field] !== undefined) acc[field] = data[field];
    return acc;
  }, {});

  if (profileUpdates.yearsOfExperience !== undefined) {
    profileUpdates.yearsOfExperience = Math.max(0, Number(profileUpdates.yearsOfExperience) || 0);
  }

  if (profileUpdates.bio !== undefined) {
    profileUpdates.bio = String(profileUpdates.bio || '').trim();
  }

  if (profileUpdates.profilePhoto !== undefined) {
    profileUpdates.profilePhoto = String(profileUpdates.profilePhoto || '').trim();
  }

  let profile = await Farmer.findOne({ userId });
  if (!profile) {
    profile = new Farmer({ userId });
  }

  Object.assign(profile, profileUpdates);
  await profile.save();

  return {
    user: user.toJSON(),
    profile,
    farmerId: String(profile._id),
  };
};
