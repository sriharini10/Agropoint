/**
 * AgroPoint – Auth Service
 */
const jwt     = require('jsonwebtoken');
const User    = require('../../../../database/models/User');
const Farmer  = require('../../../../database/models/Farmer');
const Consumer= require('../../../../database/models/Consumer');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../../../config/env');

const signToken = (payload) => jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

exports.register = async ({ name, email, phone, password, role, location, yearsOfExperience, farmType, preferredLanguage, region }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedPhone = phone.trim();

  // Check if user exists by email or phone
  const existing = await User.findOne({
    $or: [{ email: normalizedEmail }, { phone: normalizedPhone }],
  }).select('+password');

  if (existing) {
    const passwordMatches = await existing.comparePassword(password);

    if (!passwordMatches) {
      throw Object.assign(
        new Error('An account already exists with this email or phone. Please login with that account first.'),
        { statusCode: 409 }
      );
    }

    // Add role if user exists but doesn't have this role
    if (!existing.roles.includes(role)) {
      existing.roles.push(role);
      existing.activeRole = role;
      if (preferredLanguage) existing.preferredLanguage = preferredLanguage;
      if (region) existing.region = region;
      await existing.save();
      if (role === 'farmer') await Farmer.create({ userId: existing._id, yearsOfExperience, farmType });
      if (role === 'consumer') await Consumer.create({ userId: existing._id });
      return { user: existing };
    }
    throw Object.assign(new Error('Email already registered with this role'), { statusCode: 409 });
  }

  const user = await User.create({
    name,
    email: normalizedEmail,
    phone: normalizedPhone,
    password,
    roles: [role],
    activeRole: role,
    location,
    preferredLanguage: ['en', 'ta'].includes(preferredLanguage) ? preferredLanguage : 'en',
    region: region || 'IN',
  });
  if (role === 'farmer')   await Farmer.create({ userId: user._id, yearsOfExperience: yearsOfExperience || 0, farmType: farmType || 'mixed' });
  if (role === 'consumer') await Consumer.create({ userId: user._id });

  return { user };
};

exports.login = async ({ identifier, password }) => {
  const normalizedIdentifier = identifier.trim();
  const query = normalizedIdentifier.includes('@')
    ? { email: normalizedIdentifier.toLowerCase() }
    : { phone: normalizedIdentifier };
  const user = await User.findOne(query).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw Object.assign(new Error('Invalid credentials'), { statusCode: 401 });
  }
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  const token = signToken({ id: user._id, email: user.email, roles: user.roles, activeRole: user.activeRole });
  return { token, user };
};

exports.forgotPassword = async ({ identifier, newPassword }) => {
  const normalizedIdentifier = (identifier || '').trim();
  if (!normalizedIdentifier) {
    throw Object.assign(new Error('Email or phone is required'), { statusCode: 400 });
  }
  if (!newPassword || newPassword.length < 6) {
    throw Object.assign(new Error('New password must be at least 6 characters'), { statusCode: 400 });
  }

  const query = normalizedIdentifier.includes('@')
    ? { email: normalizedIdentifier.toLowerCase() }
    : { phone: normalizedIdentifier };

  const user = await User.findOne(query).select('+password');
  if (!user) {
    throw Object.assign(new Error('Account not found'), { statusCode: 404 });
  }

  user.password = newPassword;
  await user.save();

  return { message: 'Password reset successful. Please login with your new password.' };
};

exports.switchRole = async (userId, role) => {
  const user = await User.findById(userId);
  if (!user)                      throw Object.assign(new Error('User not found'), { statusCode: 404 });
  if (!user.roles.includes(role)) throw Object.assign(new Error(`You don't have the ${role} role`), { statusCode: 403 });
  user.activeRole = role;
  await user.save();
  const token = signToken({ id: user._id, email: user.email, roles: user.roles, activeRole: role });
  return { token, user };
};

exports.getMe = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });
  const userJson = user.toJSON();
  let enrichedUser = { ...userJson };

  if (user.roles?.includes('farmer')) {
    const farmerProfile = await Farmer.findOne({ userId }).lean();
    if (farmerProfile) {
      enrichedUser = {
        ...enrichedUser,
        farmerProfile,
        yearsOfExperience: farmerProfile.yearsOfExperience || 0,
        experienceStars: farmerProfile.experienceStars || 1,
        farmType: farmerProfile.farmType || 'mixed',
        bio: farmerProfile.bio || '',
        profilePhoto: farmerProfile.profilePhoto || enrichedUser.profilePhoto || '',
        rating: Number(farmerProfile.rating || 0),
        totalReviews: Number(farmerProfile.totalReviews || 0),
        farmerId: farmerProfile._id ? String(farmerProfile._id) : undefined,
      };
    }
  }

  if (user.roles?.includes('consumer')) {
    const consumerProfile = await Consumer.findOne({ userId }).populate('savedFarmers', 'name location profilePhoto');
    if (consumerProfile) {
      enrichedUser = {
        ...enrichedUser,
        consumerProfile: consumerProfile.toJSON(),
        consumerId: String(consumerProfile._id),
        preferences: consumerProfile.preferences || [],
        savedFarmers: (consumerProfile.savedFarmers || []).map((farmer) => ({
          _id: farmer._id,
          name: farmer.name,
          location: farmer.location,
          profilePhoto: farmer.profilePhoto || '',
        })),
        address: consumerProfile.address || {},
      };
    }
  }

  return enrichedUser;
};
