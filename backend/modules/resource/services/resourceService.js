/**
 * AgroPoint – Resource Service
 */
const Resource = require('../../../../database/models/Resource');
const User = require('../../../../database/models/User');

const allowedCategories = ['seeds', 'fertilizer', 'tool', 'pesticide', 'manure', 'others'];
const allowedShareTypes = ['free', 'paid', 'exchange'];

const ensureFarmer = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });
  if (!user.roles?.includes('farmer')) {
    throw Object.assign(new Error('Only farmers can share resources'), { statusCode: 403 });
  }
  return user;
};

const serializeResource = (resource) => ({
  ...resource.toObject(),
  resourceId: String(resource._id),
  resourceName: resource.name,
  quantityAvailable: resource.quantity,
});

exports.getAll = async (userId, query = {}) => {
  const filter = {};
  if (query.mine === 'true' || query.mine === '1') filter.ownerFarmerId = userId;
  if (query.availableOnly === 'true' || query.availableOnly === '1') filter.isAvailable = true;
  if (query.category && allowedCategories.includes(String(query.category).toLowerCase())) {
    filter.category = String(query.category).toLowerCase();
  }
  if (query.shareType && allowedShareTypes.includes(String(query.shareType).toLowerCase())) {
    filter.shareType = String(query.shareType).toLowerCase();
  }
  if (query.search) {
    filter.$or = [
      { name: { $regex: query.search, $options: 'i' } },
      { description: { $regex: query.search, $options: 'i' } },
      { 'location.city': { $regex: query.search, $options: 'i' } },
      { 'location.state': { $regex: query.search, $options: 'i' } },
    ];
  }

  const items = await Resource.find(filter)
    .populate('ownerFarmerId', 'name phone location')
    .sort({ createdAt: -1 });

  return items.map(serializeResource);
};

exports.getById = async (id) => {
  const item = await Resource.findById(id).populate('ownerFarmerId', 'name phone location');
  if (!item) throw Object.assign(new Error('Resource not found'), { statusCode: 404 });
  return serializeResource(item);
};

exports.create = async (userId, data) => {
  const user = await ensureFarmer(userId);
  const resourceName = (data.resourceName || data.name || '').trim();
  const category = String(data.category || '').trim().toLowerCase();
  const shareType = String(data.shareType || (Number(data.price) > 0 ? 'paid' : 'free')).trim().toLowerCase();
  const quantity = Number(data.quantityAvailable || data.quantity || 0);

  if (!resourceName) throw Object.assign(new Error('Resource name is required'), { statusCode: 400 });
  if (!allowedCategories.includes(category)) throw Object.assign(new Error('Valid resource category is required'), { statusCode: 400 });
  if (!allowedShareTypes.includes(shareType)) throw Object.assign(new Error('Valid sharing type is required'), { statusCode: 400 });
  if (quantity <= 0) throw Object.assign(new Error('Quantity available must be greater than zero'), { statusCode: 400 });

  const item = await Resource.create({
    ownerFarmerId: userId,
    name: resourceName,
    category,
    quantity,
    unit: (data.unit || 'kg').trim(),
    shareType,
    price: Number(data.price || 0),
    description: (data.description || '').trim(),
    location: {
      city: data.location?.city || data.location || user.location?.city || '',
      state: data.location?.state || user.location?.state || '',
    },
    isAvailable: data.isAvailable !== undefined ? Boolean(data.isAvailable) : true,
  });

  const populated = await Resource.findById(item._id).populate('ownerFarmerId', 'name phone location');
  return serializeResource(populated);
};

exports.update = async (id, userId, data) => {
  await ensureFarmer(userId);
  const item = await Resource.findOne({ _id: id, ownerFarmerId: userId });
  if (!item) throw Object.assign(new Error('Resource not found or access denied'), { statusCode: 404 });

  const nextCategory = data.category ? String(data.category).trim().toLowerCase() : item.category;
  const nextShareType = data.shareType ? String(data.shareType).trim().toLowerCase() : item.shareType;
  if (data.category && !allowedCategories.includes(nextCategory)) {
    throw Object.assign(new Error('Valid resource category is required'), { statusCode: 400 });
  }
  if (data.shareType && !allowedShareTypes.includes(nextShareType)) {
    throw Object.assign(new Error('Valid sharing type is required'), { statusCode: 400 });
  }

  if (data.resourceName || data.name) item.name = (data.resourceName || data.name).trim();
  item.category = nextCategory;
  item.shareType = nextShareType;
  if (data.quantityAvailable !== undefined || data.quantity !== undefined) item.quantity = Number(data.quantityAvailable || data.quantity || 0);
  if (data.unit !== undefined) item.unit = (data.unit || 'kg').trim();
  if (data.price !== undefined) item.price = Number(data.price || 0);
  if (data.description !== undefined) item.description = (data.description || '').trim();
  if (data.isAvailable !== undefined) item.isAvailable = Boolean(data.isAvailable);
  if (data.location !== undefined) {
    item.location = {
      city: data.location?.city || data.location || item.location?.city || '',
      state: data.location?.state || item.location?.state || '',
    };
  }

  await item.save();
  const populated = await Resource.findById(item._id).populate('ownerFarmerId', 'name phone location');
  return serializeResource(populated);
};

exports.remove = async (id, userId) => {
  await ensureFarmer(userId);
  const item = await Resource.findOneAndDelete({ _id: id, ownerFarmerId: userId });
  if (!item) throw Object.assign(new Error('Resource not found or access denied'), { statusCode: 404 });
};
