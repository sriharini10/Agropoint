/**
 * AgroPoint – In-App Notification Service
 */
const Notification = require('../../database/models/Notification');

const createNotification = async ({ userId, title, message, type, link }) => {
  try {
    await Notification.create({ userId, title, message, type, link });
  } catch (err) {
    console.error('Notification error:', err.message);
  }
};

const notifyTypes = {
  DEMAND_ALERT:      'demand_alert',
  ORDER_UPDATE:      'order_update',
  CART_REMINDER:     'cart_reminder',
  RENTAL_REQUEST:    'rental_request',
  CONNECTION_REQUEST:'connection_request',
  MESSAGE:           'message',
  REVIEW:            'review',
};

module.exports = { createNotification, notifyTypes };
