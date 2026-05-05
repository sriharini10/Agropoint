/**
 * AgroPoint – Equipment Service
 */
const Equipment = require('../../../../database/models/Equipment');
const RentalOrder = require('../../../../database/models/RentalOrder');
const User = require('../../../../database/models/User');
const { createNotification, notifyTypes } = require('../../../utils/notificationService');

const allowedCategories = ['machine', 'tool', 'irrigation', 'storage', 'transport', 'others'];
const allowedStatuses = ['available', 'rented', 'maintenance'];
const allowedRequestStatuses = ['approved', 'rejected', 'in_use', 'completed', 'cancelled'];
const allowedPaymentStatuses = ['pending', 'paid', 'refunded'];

const normalizeImages = (images) => {
  if (!images) return [];
  if (Array.isArray(images)) return images.filter(Boolean).map((item) => String(item).trim()).filter(Boolean);
  return String(images)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

const normalizeLocation = (location, fallbackLocation = {}) => {
  if (typeof location === 'string') {
    return { city: location.trim(), state: fallbackLocation.state || '' };
  }
  return {
    city: location?.city || fallbackLocation.city || '',
    state: location?.state || fallbackLocation.state || '',
    lat: location?.lat ?? fallbackLocation.lat,
    lng: location?.lng ?? fallbackLocation.lng,
  };
};

const ensureFarmer = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });
  if (!user.roles?.includes('farmer')) {
    throw Object.assign(new Error('Only farmers can manage equipment rentals'), { statusCode: 403 });
  }
  return user;
};

const serializeEquipment = (equipment) => ({
  ...equipment.toObject(),
  equipmentId: String(equipment._id),
  equipmentName: equipment.name,
});

const serializeRentalRequest = (request) => ({
  ...request.toObject(),
  rentalRequestId: String(request._id),
});

exports.getAll = async (userId, query = {}) => {
  const filter = {};
  if (query.mine === 'true' || query.mine === '1') filter.ownerFarmerId = userId;
  else if (query.ownerFarmerId) filter.ownerFarmerId = query.ownerFarmerId;

  if (query.category && allowedCategories.includes(String(query.category).toLowerCase())) {
    filter.category = String(query.category).toLowerCase();
  }
  if (query.availabilityStatus && allowedStatuses.includes(String(query.availabilityStatus).toLowerCase())) {
    filter.availabilityStatus = String(query.availabilityStatus).toLowerCase();
  }
  if (query.search) {
    filter.$or = [
      { name: { $regex: query.search, $options: 'i' } },
      { description: { $regex: query.search, $options: 'i' } },
      { 'location.city': { $regex: query.search, $options: 'i' } },
      { 'location.state': { $regex: query.search, $options: 'i' } },
    ];
  }

  const items = await Equipment.find(filter)
    .populate('ownerFarmerId', 'name phone location')
    .sort({ createdAt: -1 });

  return items.map(serializeEquipment);
};

exports.getById = async (id) => {
  const item = await Equipment.findById(id).populate('ownerFarmerId', 'name phone location');
  if (!item) throw Object.assign(new Error('Equipment not found'), { statusCode: 404 });
  return serializeEquipment(item);
};

exports.create = async (userId, data) => {
  const user = await ensureFarmer(userId);
  const equipmentName = (data.equipmentName || data.name || '').trim();
  const category = String(data.category || '').trim().toLowerCase();
  const rentalPricePerHour = Number(data.rentalPricePerHour || 0);
  const rentalPricePerDay = Number(data.rentalPricePerDay || 0);

  if (!equipmentName) throw Object.assign(new Error('Equipment name is required'), { statusCode: 400 });
  if (!allowedCategories.includes(category)) throw Object.assign(new Error('Valid equipment category is required'), { statusCode: 400 });
  if (rentalPricePerHour < 0 || rentalPricePerDay < 0 || (!rentalPricePerHour && !rentalPricePerDay)) {
    throw Object.assign(new Error('Provide a valid hourly or daily rental price'), { statusCode: 400 });
  }

  const item = await Equipment.create({
    ownerFarmerId: userId,
    name: equipmentName,
    category,
    rentalPricePerHour,
    rentalPricePerDay,
    availabilityStatus: allowedStatuses.includes(String(data.availabilityStatus || '').toLowerCase())
      ? String(data.availabilityStatus).toLowerCase()
      : 'available',
    location: normalizeLocation(data.location, user.location),
    description: (data.description || '').trim(),
    images: normalizeImages(data.equipmentImages || data.images),
    securityDeposit: Number(data.securityDeposit || 0),
    availableFrom: data.availableFrom || null,
    availableTo: data.availableTo || null,
  });

  const populated = await Equipment.findById(item._id).populate('ownerFarmerId', 'name phone location');
  return serializeEquipment(populated);
};

exports.update = async (id, userId, data) => {
  await ensureFarmer(userId);
  const item = await Equipment.findOne({ _id: id, ownerFarmerId: userId });
  if (!item) throw Object.assign(new Error('Equipment not found or access denied'), { statusCode: 404 });

  const nextCategory = data.category ? String(data.category).trim().toLowerCase() : item.category;
  if (data.category && !allowedCategories.includes(nextCategory)) {
    throw Object.assign(new Error('Valid equipment category is required'), { statusCode: 400 });
  }

  if (data.equipmentName || data.name) item.name = (data.equipmentName || data.name).trim();
  item.category = nextCategory;
  if (data.rentalPricePerHour !== undefined) item.rentalPricePerHour = Number(data.rentalPricePerHour || 0);
  if (data.rentalPricePerDay !== undefined) item.rentalPricePerDay = Number(data.rentalPricePerDay || 0);
  if (data.securityDeposit !== undefined) item.securityDeposit = Number(data.securityDeposit || 0);
  if (data.availabilityStatus && allowedStatuses.includes(String(data.availabilityStatus).toLowerCase())) {
    item.availabilityStatus = String(data.availabilityStatus).toLowerCase();
  }
  if (data.description !== undefined) item.description = (data.description || '').trim();
  if (data.equipmentImages !== undefined || data.images !== undefined) item.images = normalizeImages(data.equipmentImages || data.images);
  if (data.location !== undefined) item.location = normalizeLocation(data.location, item.location);
  if (data.availableFrom !== undefined) item.availableFrom = data.availableFrom || null;
  if (data.availableTo !== undefined) item.availableTo = data.availableTo || null;

  await item.save();
  const populated = await Equipment.findById(item._id).populate('ownerFarmerId', 'name phone location');
  return serializeEquipment(populated);
};

exports.remove = async (id, userId) => {
  await ensureFarmer(userId);
  const item = await Equipment.findOneAndDelete({ _id: id, ownerFarmerId: userId });
  if (!item) throw Object.assign(new Error('Equipment not found or access denied'), { statusCode: 404 });
};

exports.getRentalRequests = async (userId, query = {}) => {
  await ensureFarmer(userId);
  const mode = query.mode === 'renter' ? 'renter' : 'owner';
  const filter = mode === 'renter' ? { renterFarmerId: userId } : { ownerFarmerId: userId };

  const requests = await RentalOrder.find(filter)
    .populate('equipmentId', 'name category rentalPricePerHour rentalPricePerDay securityDeposit availabilityStatus')
    .populate('renterFarmerId', 'name phone')
    .populate('ownerFarmerId', 'name phone')
    .sort({ createdAt: -1 });

  return requests.map(serializeRentalRequest);
};

exports.createRentalRequest = async (equipmentId, userId, data) => {
  await ensureFarmer(userId);
  const item = await Equipment.findById(equipmentId).populate('ownerFarmerId', 'name');
  if (!item) throw Object.assign(new Error('Equipment not found'), { statusCode: 404 });
  if (String(item.ownerFarmerId._id || item.ownerFarmerId) === String(userId)) {
    throw Object.assign(new Error('You cannot rent your own equipment'), { statusCode: 400 });
  }
  if (item.availabilityStatus !== 'available') {
    throw Object.assign(new Error('This equipment is not currently available'), { statusCode: 400 });
  }

  const startDate = new Date(data.startDate);
  const endDate = new Date(data.endDate);
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime()) || endDate < startDate) {
    throw Object.assign(new Error('Choose a valid rental period'), { statusCode: 400 });
  }

  const totalHours = Math.max(1, Math.ceil((endDate - startDate) / (1000 * 60 * 60)));
  const totalDays = Math.max(1, Math.ceil(totalHours / 24));
  const useHourlyRate = item.rentalPricePerHour > 0 && totalHours < 24;
  const totalAmount = useHourlyRate
    ? totalHours * item.rentalPricePerHour + (item.securityDeposit || 0)
    : totalDays * item.rentalPricePerDay + (item.securityDeposit || 0);

  const request = await RentalOrder.create({
    equipmentId,
    renterFarmerId: userId,
    ownerFarmerId: item.ownerFarmerId._id || item.ownerFarmerId,
    startDate,
    endDate,
    totalDays,
    totalAmount,
    notes: (data.notes || '').trim(),
  });

  item.rentalRequests.push(request._id);
  await item.save();

  await createNotification({
    userId: item.ownerFarmerId._id || item.ownerFarmerId,
    title: 'New equipment rental request',
    message: `A farmer requested ${item.name}. Review the request in My Equipment.`,
    type: notifyTypes.RENTAL_REQUEST,
    link: '/frontend/modules/equipment/pages/my-equipment.html',
  });

  const populated = await RentalOrder.findById(request._id)
    .populate('equipmentId', 'name category rentalPricePerHour rentalPricePerDay securityDeposit availabilityStatus')
    .populate('renterFarmerId', 'name phone')
    .populate('ownerFarmerId', 'name phone');
  return serializeRentalRequest(populated);
};

exports.updateRentalRequest = async (requestId, userId, data = {}) => {
  await ensureFarmer(userId);
  const request = await RentalOrder.findById(requestId)
    .populate('equipmentId')
    .populate('renterFarmerId', 'name')
    .populate('ownerFarmerId', 'name');

  if (!request) throw Object.assign(new Error('Rental request not found'), { statusCode: 404 });

  const nextStatus = data.status ? String(data.status).toLowerCase() : request.status;
  const nextPaymentStatus = data.paymentStatus ? String(data.paymentStatus).toLowerCase() : request.paymentStatus;
  const isOwner = String(request.ownerFarmerId._id || request.ownerFarmerId) === String(userId);
  const isRenter = String(request.renterFarmerId._id || request.renterFarmerId) === String(userId);

  if (data.status && !allowedRequestStatuses.includes(nextStatus)) {
    throw Object.assign(new Error('Unsupported rental request status'), { statusCode: 400 });
  }
  if (data.paymentStatus && !allowedPaymentStatuses.includes(nextPaymentStatus)) {
    throw Object.assign(new Error('Unsupported payment status'), { statusCode: 400 });
  }

  if (data.status && !isOwner) {
    throw Object.assign(new Error('Only the equipment owner can change request status'), { statusCode: 403 });
  }
  if (data.paymentStatus && !(isOwner || isRenter)) {
    throw Object.assign(new Error('Only participants can update payment status'), { statusCode: 403 });
  }

  if (data.status) request.status = nextStatus;
  if (data.paymentStatus) request.paymentStatus = nextPaymentStatus;
  if (data.notes !== undefined) request.notes = (data.notes || '').trim();

  const equipment = request.equipmentId;
  if (equipment) {
    if (request.status === 'approved' && request.paymentStatus === 'paid') equipment.availabilityStatus = 'rented';
    if (request.status === 'in_use') equipment.availabilityStatus = 'rented';
    if (['rejected', 'cancelled', 'completed'].includes(request.status)) equipment.availabilityStatus = 'available';
    await equipment.save();
  }

  await request.save();

  const notifyUserId = isOwner ? (request.renterFarmerId._id || request.renterFarmerId) : (request.ownerFarmerId._id || request.ownerFarmerId);
  await createNotification({
    userId: notifyUserId,
    title: 'Equipment rental updated',
    message: `Rental request for ${equipment?.name || 'equipment'} is now ${request.status}.`,
    type: notifyTypes.RENTAL_REQUEST,
    link: '/frontend/modules/equipment/pages/my-equipment.html',
  });

  const populated = await RentalOrder.findById(request._id)
    .populate('equipmentId', 'name category rentalPricePerHour rentalPricePerDay securityDeposit availabilityStatus')
    .populate('renterFarmerId', 'name phone')
    .populate('ownerFarmerId', 'name phone');
  return serializeRentalRequest(populated);
};
