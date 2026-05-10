const express = require('express');
const router = express.Router();
const { isAuth } = require('../middleware/auth');
const nc = require('../controllers/notificationController');

router.get('/', isAuth, nc.getNotifications);
router.get('/unread-count', isAuth, nc.getUnreadCount);
router.put('/read-all', isAuth, nc.markAllAsRead);
router.delete('/clear-all', isAuth, nc.clearAllNotifications);
router.put('/:id/read', isAuth, nc.markAsRead);
router.delete('/:id', isAuth, nc.deleteNotification);

module.exports = router;
