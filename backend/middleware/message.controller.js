const db = require('../config/db');

// ─── GET ALL CONVERSATIONS (inbox) ───────────────────────────
const getInbox = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get latest message per conversation thread
    const [threads] = await db.query(`
      SELECT
        m.id, m.body, m.sent_at, m.is_read,
        m.listing_id,
        l.title AS listing_title,
        CASE
          WHEN m.sender_id = ? THEN m.receiver_id
          ELSE m.sender_id
        END AS other_user_id,
        CASE
          WHEN m.sender_id = ? THEN u2.name
          ELSE u1.name
        END AS other_user_name,
        CASE
          WHEN m.sender_id = ? THEN u2.avatar
          ELSE u1.avatar
        END AS other_user_avatar
      FROM messages m
      JOIN users u1 ON m.sender_id = u1.id
      JOIN users u2 ON m.receiver_id = u2.id
      LEFT JOIN listings l ON m.listing_id = l.id
      WHERE m.id IN (
        SELECT MAX(id) FROM messages
        WHERE sender_id = ? OR receiver_id = ?
        GROUP BY
          LEAST(sender_id, receiver_id),
          GREATEST(sender_id, receiver_id),
          listing_id
      )
      ORDER BY m.sent_at DESC
    `, [userId, userId, userId, userId, userId]);

    res.json({ threads });

  } catch (err) {
    console.error('getInbox error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// ─── GET CONVERSATION THREAD ─────────────────────────────────
const getThread = async (req, res) => {
  try {
    const userId = req.user.id;
    const { other_user_id, listing_id } = req.query;

    if (!other_user_id) {
      return res.status(400).json({ message: 'other_user_id is required' });
    }

    let query = `
      SELECT
        m.id, m.body, m.sent_at, m.is_read,
        m.sender_id, m.receiver_id,
        u.name AS sender_name, u.avatar AS sender_avatar
      FROM messages m
      JOIN users u ON m.sender_id = u.id
      WHERE (
        (m.sender_id = ? AND m.receiver_id = ?) OR
        (m.sender_id = ? AND m.receiver_id = ?)
      )
    `;
    const params = [userId, other_user_id, other_user_id, userId];

    if (listing_id) {
      query += ` AND m.listing_id = ?`;
      params.push(listing_id);
    }

    query += ` ORDER BY m.sent_at ASC`;

    const [messages] = await db.query(query, params);

    // Mark messages as read
    await db.query(
      `UPDATE messages SET is_read = 1
       WHERE receiver_id = ? AND sender_id = ? AND is_read = 0`,
      [userId, other_user_id]
    );

    res.json({ messages });

  } catch (err) {
    console.error('getThread error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// ─── SEND MESSAGE (REST fallback) ────────────────────────────
const sendMessage = async (req, res) => {
  try {
    const { receiver_id, listing_id, body } = req.body;

    if (!receiver_id || !body) {
      return res.status(400).json({ message: 'receiver_id and body are required' });
    }

    // Can't message yourself
    if (Number(receiver_id) === req.user.id) {
      return res.status(400).json({ message: 'Cannot message yourself' });
    }

    const [result] = await db.query(
      `INSERT INTO messages (sender_id, receiver_id, listing_id, body)
       VALUES (?, ?, ?, ?)`,
      [req.user.id, receiver_id, listing_id || null, body]
    );

    res.status(201).json({
      message: 'Message sent',
      messageId: result.insertId
    });

  } catch (err) {
    console.error('sendMessage error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// ─── UNREAD COUNT ─────────────────────────────────────────────
const getUnreadCount = async (req, res) => {
  try {
    const [[{ count }]] = await db.query(
      `SELECT COUNT(*) AS count FROM messages
       WHERE receiver_id = ? AND is_read = 0`,
      [req.user.id]
    );

    res.json({ unread: count });

  } catch (err) {
    console.error('unreadCount error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getInbox, getThread, sendMessage, getUnreadCount };