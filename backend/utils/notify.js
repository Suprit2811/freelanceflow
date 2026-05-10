const { Notification } = require('../models');

const createNotification = async (userId, type, title, message, referenceId = null) => {
  try {
    await Notification.create({
      user_id: userId,
      type,
      title,
      message,
      reference_id: referenceId,
      is_read: false,
    });
  } catch (err) {
    console.error('Failed to create notification:', err.message);
  }
};

module.exports = { createNotification };
