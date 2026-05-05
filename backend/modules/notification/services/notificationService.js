/**
 * AgroPoint – Notification Service
 * TODO: Implement business logic
 */
const Notification = require('../../../../database/models/Notification');
const DemandSignal = require('../../../../database/models/DemandSignal');
const Product = require('../../../../database/models/Product');
const User = require('../../../../database/models/User');
const { sendEmail, emailTemplates } = require('../../../utils/emailService');
const { notificationText } = require('../../../utils/localization');

const DEMAND_SIGNAL_WINDOW_HOURS = 72;
const DEMAND_NOTIFICATION_COOLDOWN_HOURS = 12;
const MIN_DEMAND_SCORE = 4;
const MIN_UNIQUE_CONSUMERS = 2;

const normalizeText = (value = '') =>
  String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const titleCase = (value = '') =>
  value
    .split(' ')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

const inferDemandFromQuery = (queryText = '', fallbackLocation = {}) => {
  const normalized = normalizeText(queryText);
  const tokens = normalized.split(' ').filter(Boolean);
  const stopWords = new Set([
    'near', 'in', 'around', 'buy', 'price', 'fresh', 'best', 'available', 'availability',
    'organic', 'local', 'from', 'for', 'with', 'and', 'or', 'today', 'online', 'wishlist',
  ]);

  const cityTokens = normalizeText(fallbackLocation.city || '').split(' ').filter(Boolean);
  const stateTokens = normalizeText(fallbackLocation.state || '').split(' ').filter(Boolean);
  const filtered = tokens.filter((token) =>
    token && !stopWords.has(token) && !cityTokens.includes(token) && !stateTokens.includes(token)
  );

  const cropTokens = filtered.slice(0, 3);
  const cropName = titleCase(cropTokens.join(' ') || normalized || 'General Produce');
  return {
    cropName,
    normalizedCrop: normalizeText(cropName),
    isOrganic: normalized.includes('organic'),
    city: fallbackLocation.city || '',
    state: fallbackLocation.state || '',
  };
};

const demandPriority = (score) => (score >= 8 ? 'high' : 'medium');

const buildDemandLink = (cropName) =>
  `/frontend/modules/analytics/pages/analytics.html?crop=${encodeURIComponent(cropName)}`;

async function notifyFarmersAboutDemand({ cropName, normalizedCrop, isOrganic, city, state, searches, wishlists, uniqueConsumers }) {
  const recentCutoff = new Date(Date.now() - DEMAND_NOTIFICATION_COOLDOWN_HOURS * 60 * 60 * 1000);
  const matchingProducts = await Product.find({
    isActive: true,
    $or: [
      { name: { $regex: normalizedCrop, $options: 'i' } },
      { nameTa: { $regex: normalizedCrop, $options: 'i' } },
      { searchTags: { $elemMatch: { $regex: normalizedCrop, $options: 'i' } } },
    ],
    ...(city ? { 'location.city': { $regex: `^${city}$`, $options: 'i' } } : {}),
  }).select('farmerId');

  const farmerIds = [...new Set(matchingProducts.map((product) => String(product.farmerId)).filter(Boolean))];
  if (!farmerIds.length) return;

  const farmers = await User.find({
    _id: { $in: farmerIds },
    roles: 'farmer',
    isActive: true,
  }).select('email location preferredLanguage');
  const link = buildDemandLink(cropName);

  await Promise.all(farmers.map(async (farmer) => {
    const lang = farmer.preferredLanguage || 'en';
    const title = notificationText.demandAlertTitle({ cropName, isOrganic }, lang);
    const message = notificationText.demandAlertMessage({ cropName, isOrganic, city, searches, wishlists, uniqueConsumers }, lang);
    const existing = await Notification.findOne({
      userId: farmer._id,
      type: 'demand_alert',
      title,
      createdAt: { $gte: recentCutoff },
    });
    if (existing) return;

    await Notification.create({
      userId: farmer._id,
      title,
      message,
      type: 'demand_alert',
      link,
      isRead: false,
    });

    if (farmer.email) {
      const locationLabel = city || farmer.location?.city || state || 'your area';
      const template = emailTemplates.demandAlert(`${isOrganic ? 'Organic ' : ''}${cropName}`, locationLabel);
      await sendEmail({ to: farmer.email, subject: template.subject, html: template.html });
    }
  }));
}

exports.getAll = async (userId, query = {}) => {
  const limit = Math.min(Number(query.limit) || 25, 100);
  return Notification.find({ userId }).sort({ createdAt: -1 }).limit(limit);
};

exports.getById = async (id, userId) => {
  const notification = await Notification.findOne({ _id: id, userId });
  if (!notification) throw Object.assign(new Error('Notification not found'), { statusCode: 404 });
  return notification;
};

exports.create = async (userId, data) => Notification.create({ userId, ...data });

exports.update = async (id, userId, data) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: id, userId },
    data,
    { new: true, runValidators: true }
  );
  if (!notification) throw Object.assign(new Error('Notification not found'), { statusCode: 404 });
  return notification;
};

exports.remove = async (id, userId) => {
  await Notification.findOneAndDelete({ _id: id, userId });
};

exports.recordDemandSignal = async (userId, data = {}) => {
  const user = await User.findById(userId).select('roles location');
  if (!user || !user.roles?.includes('consumer')) {
    return { recorded: false, reason: 'Only consumer demand is tracked' };
  }

  let cropData;
  let product = null;

  if (data.productId) {
    product = await Product.findById(data.productId).select('name isOrganic location');
    if (!product) throw Object.assign(new Error('Product not found for demand signal'), { statusCode: 404 });
    cropData = {
      cropName: product.name,
      normalizedCrop: normalizeText(product.name),
      isOrganic: !!product.isOrganic,
      city: user.location?.city || product.location?.city || '',
      state: user.location?.state || product.location?.state || '',
    };
  } else {
    cropData = inferDemandFromQuery(data.queryText || data.query || '', user.location || {});
  }

  if (!cropData.normalizedCrop) {
    return { recorded: false, reason: 'No crop keyword found' };
  }

  await DemandSignal.create({
    userId,
    signalType: data.signalType || 'search',
    source: data.source || 'app',
    queryText: data.queryText || data.query || '',
    cropName: cropData.cropName,
    normalizedCrop: cropData.normalizedCrop,
    isOrganic: cropData.isOrganic,
    productId: data.productId || product?._id,
    city: cropData.city,
    state: cropData.state,
  });

  const windowStart = new Date(Date.now() - DEMAND_SIGNAL_WINDOW_HOURS * 60 * 60 * 1000);
  const relatedSignals = await DemandSignal.find({
    normalizedCrop: cropData.normalizedCrop,
    ...(cropData.city ? { city: cropData.city } : {}),
    createdAt: { $gte: windowStart },
  }).select('userId signalType');

  const searches = relatedSignals.filter((signal) => signal.signalType === 'search').length;
  const wishlists = relatedSignals.filter((signal) => signal.signalType === 'wishlist').length;
  const uniqueConsumers = new Set(relatedSignals.map((signal) => String(signal.userId))).size;
  const score = searches + (wishlists * 2);

  if (score >= MIN_DEMAND_SCORE && uniqueConsumers >= MIN_UNIQUE_CONSUMERS) {
    await notifyFarmersAboutDemand({
      cropName: cropData.cropName,
      normalizedCrop: cropData.normalizedCrop,
      isOrganic: cropData.isOrganic,
      city: cropData.city,
      state: cropData.state,
      searches,
      wishlists,
      uniqueConsumers,
    });
  }

  return {
    recorded: true,
    cropName: cropData.cropName,
    city: cropData.city,
    score,
    searches,
    wishlists,
    uniqueConsumers,
    priority: demandPriority(score),
  };
};

exports.getDemandAlerts = async (userId) => {
  const notifications = await Notification.find({ userId, type: 'demand_alert' })
    .sort({ createdAt: -1 })
    .limit(10);

  return notifications.map((item) => ({
    id: item._id,
    cropName: item.title.replace(/^(High Demand:|அதிக தேவை:)\s*/i, ''),
    title: item.title,
    message: item.message,
    link: item.link,
    createdAt: item.createdAt,
    isRead: item.isRead,
  }));
};
