/**
 * AgroPoint - Network Service
 */
const Connection = require('../../../../database/models/Connection');
const User = require('../../../../database/models/User');

const assertFarmerUser = async (userId) => {
  const user = await User.findById(userId).select('name roles activeRole location isActive');
  if (!user || user.isActive === false) {
    throw Object.assign(new Error('User not found'), { statusCode: 404 });
  }
  if (!user.roles?.includes('farmer')) {
    throw Object.assign(new Error('Only farmers can use the farmer network'), { statusCode: 403 });
  }
  return user;
};

const toConnectionResponse = (connection) => ({
  _id: connection._id,
  connectionId: String(connection._id),
  senderFarmerId: connection.senderFarmerId?._id || connection.senderFarmerId,
  receiverFarmerId: connection.receiverFarmerId?._id || connection.receiverFarmerId,
  status: connection.status,
  message: connection.message || '',
  createdAt: connection.createdAt,
  updatedAt: connection.updatedAt,
  sender: connection.senderFarmerId?._id ? {
    _id: connection.senderFarmerId._id,
    name: connection.senderFarmerId.name,
    roles: connection.senderFarmerId.roles || [],
    activeRole: connection.senderFarmerId.activeRole,
    location: connection.senderFarmerId.location || {},
  } : undefined,
  receiver: connection.receiverFarmerId?._id ? {
    _id: connection.receiverFarmerId._id,
    name: connection.receiverFarmerId.name,
    roles: connection.receiverFarmerId.roles || [],
    activeRole: connection.receiverFarmerId.activeRole,
    location: connection.receiverFarmerId.location || {},
  } : undefined,
});

const loadConnectionForUser = async (id, userId) => {
  const connection = await Connection.findById(id)
    .populate('senderFarmerId', 'name roles activeRole location isActive')
    .populate('receiverFarmerId', 'name roles activeRole location isActive');

  if (!connection) {
    throw Object.assign(new Error('Connection request not found'), { statusCode: 404 });
  }

  const participants = [
    String(connection.senderFarmerId?._id || connection.senderFarmerId),
    String(connection.receiverFarmerId?._id || connection.receiverFarmerId),
  ];

  if (!participants.includes(String(userId))) {
    throw Object.assign(new Error('Access denied'), { statusCode: 403 });
  }

  return connection;
};

exports.getAll = async (userId) => {
  await assertFarmerUser(userId);

  const connections = await Connection.find({
    $or: [{ senderFarmerId: userId }, { receiverFarmerId: userId }],
  })
    .populate('senderFarmerId', 'name roles activeRole location isActive')
    .populate('receiverFarmerId', 'name roles activeRole location isActive')
    .sort({ updatedAt: -1, createdAt: -1 });

  return connections.map(toConnectionResponse);
};

exports.getById = async (id, userId) => {
  await assertFarmerUser(userId);
  const connection = await loadConnectionForUser(id, userId);
  return toConnectionResponse(connection);
};

exports.create = async (userId, data = {}) => {
  await assertFarmerUser(userId);

  const receiverId = data.receiverFarmerId || data.targetFarmerId || data.receiverId;
  if (!receiverId) {
    throw Object.assign(new Error('Receiver farmer is required'), { statusCode: 400 });
  }
  if (String(receiverId) === String(userId)) {
    throw Object.assign(new Error('You cannot connect with yourself'), { statusCode: 400 });
  }

  await assertFarmerUser(receiverId);

  const existing = await Connection.findOne({
    $or: [
      { senderFarmerId: userId, receiverFarmerId: receiverId },
      { senderFarmerId: receiverId, receiverFarmerId: userId },
    ],
  });

  if (existing) {
    if (existing.status === 'accepted') {
      throw Object.assign(new Error('You are already connected with this farmer'), { statusCode: 409 });
    }
    if (existing.status === 'pending') {
      throw Object.assign(new Error('A connection request is already pending'), { statusCode: 409 });
    }

    existing.senderFarmerId = userId;
    existing.receiverFarmerId = receiverId;
    existing.status = 'pending';
    existing.message = String(data.message || '').trim();
    await existing.save();

    const refreshed = await Connection.findById(existing._id)
      .populate('senderFarmerId', 'name roles activeRole location isActive')
      .populate('receiverFarmerId', 'name roles activeRole location isActive');
    return toConnectionResponse(refreshed);
  }

  const connection = await Connection.create({
    senderFarmerId: userId,
    receiverFarmerId: receiverId,
    status: 'pending',
    message: String(data.message || '').trim(),
  });

  const populated = await Connection.findById(connection._id)
    .populate('senderFarmerId', 'name roles activeRole location isActive')
    .populate('receiverFarmerId', 'name roles activeRole location isActive');

  return toConnectionResponse(populated);
};

exports.update = async (id, userId, data = {}) => {
  await assertFarmerUser(userId);
  const connection = await loadConnectionForUser(id, userId);

  const nextStatus = String(data.status || '').trim().toLowerCase();
  if (!['accepted', 'rejected'].includes(nextStatus)) {
    throw Object.assign(new Error('A valid connection status is required'), { statusCode: 400 });
  }

  const isReceiver = String(connection.receiverFarmerId?._id || connection.receiverFarmerId) === String(userId);
  const isSender = String(connection.senderFarmerId?._id || connection.senderFarmerId) === String(userId);

  if (!isReceiver && !(nextStatus === 'rejected' && isSender)) {
    throw Object.assign(new Error('Only the receiving farmer can accept or reject this request'), { statusCode: 403 });
  }

  connection.status = nextStatus;
  await connection.save();

  const refreshed = await Connection.findById(connection._id)
    .populate('senderFarmerId', 'name roles activeRole location isActive')
    .populate('receiverFarmerId', 'name roles activeRole location isActive');

  return toConnectionResponse(refreshed);
};

exports.remove = async (id, userId) => {
  await assertFarmerUser(userId);
  const connection = await loadConnectionForUser(id, userId);
  await Connection.findByIdAndDelete(connection._id);
};
