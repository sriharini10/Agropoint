/**
 * AgroPoint - User Service
 */
const User = require('../../../../database/models/User');

exports.getAll = async () => User.find().select('-password');

exports.getById = async (id) => {
  const user = await User.findById(id).select('-password');
  if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });
  return user;
};

exports.create = async (userId, data) => ({ userId, ...data });

exports.update = async (id, userId, data) => {
  if (String(id) !== String(userId)) {
    throw Object.assign(new Error('Access denied'), { statusCode: 403 });
  }

  const user = await User.findByIdAndUpdate(id, data, { new: true, runValidators: true }).select('-password');
  if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });
  return user;
};

exports.remove = async (id, userId) => {
  if (String(id) !== String(userId)) {
    throw Object.assign(new Error('Access denied'), { statusCode: 403 });
  }
  await User.findByIdAndDelete(id);
};

exports.updateMyPreferences = async (userId, data = {}) => {
  const updates = {};

  if (data.preferredLanguage !== undefined) {
    const lang = ['en', 'ta'].includes(String(data.preferredLanguage)) ? String(data.preferredLanguage) : 'en';
    updates.preferredLanguage = lang;
  }

  if (data.region !== undefined) {
    updates.region = String(data.region || 'IN').trim().toUpperCase() || 'IN';
  }

  const user = await User.findByIdAndUpdate(userId, updates, { new: true, runValidators: true }).select('-password');
  if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });
  return user;
};
