const express = require('express');
const router = express.Router();
const {
  getInbox,
  getThread,
  sendMessage,
  getUnreadCount
} = require('../middleware/message.controller');
const { protect } = require('../middleware/auth.middleware');

// All message routes are protected
router.use(protect);

// GET  /api/messages/inbox
router.get('/inbox', getInbox);

// GET  /api/messages/thread?other_user_id=5&listing_id=1
router.get('/thread', getThread);

// GET  /api/messages/unread
router.get('/unread', getUnreadCount);

// POST /api/messages
router.post('/', sendMessage);

module.exports = router;
