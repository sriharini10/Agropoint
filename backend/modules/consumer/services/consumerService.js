/**
 * AgroPoint - Consumer Service
 */
const Consumer = require('../../../../database/models/Consumer');
const User = require('../../../../database/models/User');

async function ensureConsumerProfile(userId) {
  let profile = await Consumer.findOne({ userId });
  if (!profile) profile = await Consumer.create({ userId });
  return profile;
}

exports.getAll = async () => {
  return Consumer.find()
    .populate('userId', 'name email phone location profilePhoto')
    .populate('savedFarmers', 'name location profilePhoto');
};

exports.getById = async (id) => {
  const profile = await Consumer.findById(id)
    .populate('userId', 'name email phone location profilePhoto')
    .populate('savedFarmers', 'name location profilePhoto');
  if (!profile) throw Object.assign(new Error('Consumer profile not found'), { statusCode: 404 });
  return profile;
};

exports.create = async (userId, data) => {
  const existing = await Consumer.findOne({ userId });
  if (existing) return existing;
  return Consumer.create({ userId, ...data });
};

exports.update = async (id, userId, data) => {
  const profile = await Consumer.findOneAndUpdate(
    { _id: id, userId },
    data,
    { new: true, runValidators: true },
  );
  if (!profile) throw Object.assign(new Error('Consumer profile not found or access denied'), { statusCode: 404 });
  return profile;
};

exports.remove = async (id, userId) => {
  await Consumer.findOneAndDelete({ _id: id, userId });
};

exports.getMyProfile = async (userId) => {
  const user = await User.findById(userId).select('-password');
  if (!user || !user.roles.includes('consumer')) {
    throw Object.assign(new Error('Consumer profile not found'), { statusCode: 404 });
  }

  const profile = await ensureConsumerProfile(userId);
  const populatedProfile = await Consumer.findById(profile._id)
    .populate('savedFarmers', 'name location profilePhoto');

  return {
    user,
    profile: populatedProfile,
    consumerId: String(populatedProfile._id),
  };
};

exports.updateMyProfile = async (userId, data = {}) => {
  const user = await User.findById(userId);
  if (!user || !user.roles.includes('consumer')) {
    throw Object.assign(new Error('Consumer profile not found'), { statusCode: 404 });
  }

  const profile = await ensureConsumerProfile(userId);
  const preferences = Array.isArray(data.preferences)
    ? data.preferences
    : String(data.preferences || '')
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);

  profile.preferences = [...new Set(preferences)];
  profile.address = {
    label: String(data.address?.label || '').trim(),
    address: String(data.address?.address || '').trim(),
    city: String(data.address?.city || '').trim(),
    state: String(data.address?.state || '').trim(),
    pincode: String(data.address?.pincode || '').trim(),
  };

  if (profile.address.address) {
    profile.deliveryAddresses = [{
      ...profile.address,
      isDefault: true,
    }];
  }

  await profile.save();

  const populatedProfile = await Consumer.findById(profile._id)
    .populate('savedFarmers', 'name location profilePhoto');

  return {
    user: user.toJSON(),
    profile: populatedProfile,
    consumerId: String(populatedProfile._id),
  };
};

exports.addSavedFarmer = async (userId, farmerId) => {
  const user = await User.findById(userId);
  if (!user || !user.roles.includes('consumer')) {
    throw Object.assign(new Error('Consumer profile not found'), { statusCode: 404 });
  }

  const farmer = await User.findOne({ _id: farmerId, roles: 'farmer', isActive: true }).select('name location profilePhoto');
  if (!farmer) throw Object.assign(new Error('Farmer not found'), { statusCode: 404 });

  const profile = await ensureConsumerProfile(userId);
  if (!profile.savedFarmers.some((id) => String(id) === String(farmerId))) {
    profile.savedFarmers.push(farmerId);
    await profile.save();
  }

  return {
    savedFarmers: await User.find({ _id: { $in: profile.savedFarmers } }).select('name location profilePhoto'),
    consumerId: String(profile._id),
  };
};

exports.removeSavedFarmer = async (userId, farmerId) => {
  const profile = await ensureConsumerProfile(userId);
  profile.savedFarmers = profile.savedFarmers.filter((id) => String(id) !== String(farmerId));
  await profile.save();

  return {
    savedFarmers: await User.find({ _id: { $in: profile.savedFarmers } }).select('name location profilePhoto'),
    consumerId: String(profile._id),
  };
};

