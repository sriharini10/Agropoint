/**
 * AgroPoint – Chat Service
 */
const Chat = require('../../../../database/models/Chat');
const User = require('../../../../database/models/User');
const Connection = require('../../../../database/models/Connection');

const buildConversationId = (firstUserId, secondUserId) =>
  [String(firstUserId), String(secondUserId)].sort().join('_');

const getAcceptedFarmerConnectionIds = async (userId) => {
  const connections = await Connection.find({
    status: 'accepted',
    $or: [{ senderFarmerId: userId }, { receiverFarmerId: userId }],
  }).select('senderFarmerId receiverFarmerId');

  return connections.map((connection) =>
    String(connection.senderFarmerId) === String(userId)
      ? String(connection.receiverFarmerId)
      : String(connection.senderFarmerId)
  );
};

const toPartnerSummary = (user) => {
  if (!user) return null;
  return {
    _id: user._id,
    name: user.name,
    roles: user.roles || [],
    activeRole: user.activeRole,
    location: user.location || {},
    preferredLanguage: user.preferredLanguage || 'en',
    isVerified: !!user.isVerified,
  };
};

exports.getAll = async (userId, query = {}) => {
  const currentUser = await User.findById(userId).select('-password');
  if (!currentUser) {
    throw Object.assign(new Error('User not found'), { statusCode: 404 });
  }

  const searchText = (query.q || '').trim().toLowerCase();
  const messages = await Chat.find({
    $or: [{ senderId: userId }, { receiverId: userId }],
  })
    .sort({ createdAt: -1 })
    .populate('senderId', 'name roles activeRole location preferredLanguage isVerified')
    .populate('receiverId', 'name roles activeRole location preferredLanguage isVerified');

  const conversationMap = new Map();

  messages.forEach((message) => {
    const sender = message.senderId;
    const receiver = message.receiverId;
    const partner = String(sender?._id) === String(userId) ? receiver : sender;
    if (!partner) return;

    const existing = conversationMap.get(message.conversationId);
    if (!existing) {
      conversationMap.set(message.conversationId, {
        conversationId: message.conversationId,
        partner: toPartnerSummary(partner),
        lastMessage: message.message,
        lastMessageType: message.type,
        updatedAt: message.createdAt,
        unreadCount:
          String(message.senderId?._id) !== String(userId) && !message.isRead ? 1 : 0,
      });
      return;
    }

    if (String(message.senderId?._id) !== String(userId) && !message.isRead) {
      existing.unreadCount += 1;
    }
  });

  let conversations = Array.from(conversationMap.values());
  if (searchText) {
    conversations = conversations.filter((conversation) => {
      const partnerName = conversation.partner?.name?.toLowerCase() || '';
      const lastMessage = conversation.lastMessage?.toLowerCase() || '';
      return partnerName.includes(searchText) || lastMessage.includes(searchText);
    });
  }

  const contactQueries = [];
  if (currentUser.activeRole === 'farmer') {
    contactQueries.push({ roles: 'consumer' });

    const connectedFarmerIds = await getAcceptedFarmerConnectionIds(userId);
    if (connectedFarmerIds.length) {
      contactQueries.push({ _id: { $in: connectedFarmerIds }, roles: 'farmer' });
    }
  } else {
    contactQueries.push({ roles: 'farmer' });
  }

  let contacts = await User.find({
    _id: { $ne: userId },
    isActive: true,
    ...(contactQueries.length ? { $or: contactQueries } : {}),
  })
    .select('name roles activeRole location preferredLanguage isVerified')
    .sort({ updatedAt: -1 })
    .limit(24);

  if (searchText) {
    contacts = contacts.filter((contact) => {
      const name = contact.name?.toLowerCase() || '';
      const city = contact.location?.city?.toLowerCase() || '';
      return name.includes(searchText) || city.includes(searchText);
    });
  }

  return {
    currentUser: toPartnerSummary(currentUser),
    conversations,
    contacts: contacts.map((contact) => ({
      ...toPartnerSummary(contact),
      conversationId: buildConversationId(userId, contact._id),
    })),
  };
};

exports.getById = async (conversationId, userId) => {
  const messages = await Chat.find({ conversationId })
    .sort({ createdAt: 1 })
    .populate('senderId', 'name roles activeRole')
    .populate('receiverId', 'name roles activeRole');

  const filteredMessages = messages.filter((message) =>
    [String(message.senderId?._id), String(message.receiverId?._id)].includes(String(userId))
  );

  if (!filteredMessages.length) {
    return { conversationId, messages: [] };
  }

  const unreadMessageIds = filteredMessages
    .filter((message) => String(message.senderId?._id) !== String(userId) && !message.isRead)
    .map((message) => message._id);

  if (unreadMessageIds.length) {
    await Chat.updateMany({ _id: { $in: unreadMessageIds } }, { isRead: true });
  }

  const participants = new Map();
  filteredMessages.forEach((message) => {
    [message.senderId, message.receiverId].forEach((person) => {
      if (person?._id) participants.set(String(person._id), toPartnerSummary(person));
    });
  });

  return {
    conversationId,
    participants: Array.from(participants.values()),
    messages: filteredMessages.map((message) => ({
      _id: message._id,
      conversationId: message.conversationId,
      senderId: message.senderId?._id || message.senderId,
      receiverId: message.receiverId?._id || message.receiverId,
      senderName: message.senderId?.name || 'Unknown',
      receiverName: message.receiverId?.name || 'Unknown',
      message: message.message,
      type: message.type,
      isRead: message.isRead,
      createdAt: message.createdAt,
      updatedAt: message.updatedAt,
    })),
  };
};

exports.create = async (userId, data) => {
  const receiverId = data.receiverId || data.partnerId;
  const messageText = (data.message || '').trim();

  if (!receiverId) {
    throw Object.assign(new Error('Receiver is required'), { statusCode: 400 });
  }
  if (!messageText) {
    throw Object.assign(new Error('Message is required'), { statusCode: 400 });
  }

  const receiver = await User.findById(receiverId).select('name roles activeRole location preferredLanguage isVerified isActive');
  if (!receiver || receiver.isActive === false) {
    throw Object.assign(new Error('Chat recipient not found'), { statusCode: 404 });
  }

  const sender = await User.findById(userId).select('roles activeRole');
  if (!sender) {
    throw Object.assign(new Error('User not found'), { statusCode: 404 });
  }

  if (sender.roles?.includes('farmer') && receiver.roles?.includes('farmer')) {
    const connectedFarmerIds = await getAcceptedFarmerConnectionIds(userId);
    if (!connectedFarmerIds.includes(String(receiverId))) {
      throw Object.assign(
        new Error('Farmers can chat with other farmers only after the connection is accepted'),
        { statusCode: 403 }
      );
    }
  }

  const conversationId = buildConversationId(userId, receiverId);
  const chat = await Chat.create({
    conversationId,
    senderId: userId,
    receiverId,
    message: messageText,
    type: data.type || 'text',
  });

  const populated = await Chat.findById(chat._id)
    .populate('senderId', 'name roles activeRole')
    .populate('receiverId', 'name roles activeRole');

  return {
    conversationId,
    message: {
      _id: populated._id,
      conversationId: populated.conversationId,
      senderId: populated.senderId?._id || populated.senderId,
      receiverId: populated.receiverId?._id || populated.receiverId,
      senderName: populated.senderId?.name || 'Unknown',
      receiverName: populated.receiverId?.name || 'Unknown',
      message: populated.message,
      type: populated.type,
      isRead: populated.isRead,
      createdAt: populated.createdAt,
      updatedAt: populated.updatedAt,
    },
    partner: toPartnerSummary(receiver),
  };
};

exports.update = async (conversationId, userId, data) => {
  if (data?.markAsRead) {
    await Chat.updateMany(
      { conversationId, receiverId: userId, isRead: false },
      { isRead: true }
    );
    return { conversationId, updated: true };
  }

  return exports.getById(conversationId, userId);
};

exports.remove = async (id, userId) => {
  const message = await Chat.findById(id);
  if (!message) return;
  if (String(message.senderId) !== String(userId)) {
    throw Object.assign(new Error('Only the sender can delete this message'), { statusCode: 403 });
  }
  await Chat.findByIdAndDelete(id);
};
