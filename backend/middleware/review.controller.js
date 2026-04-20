const db = require('../config/db');

// ─── CREATE REVIEW ───────────────────────────────────────────
const createReview = async (req, res) => {
  try {
    const { listing_id, rating, body } = req.body;

    if (!listing_id || !rating) {
      return res.status(400).json({ message: 'listing_id and rating are required' });
    }
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    // Only students can review
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Only students can leave reviews' });
    }

    // Check listing exists
    const [[listing]] = await db.query(
      'SELECT id FROM listings WHERE id = ?', [listing_id]
    );
    if (!listing) return res.status(404).json({ message: 'Listing not found' });

    // Check already reviewed
    const [[existing]] = await db.query(
      'SELECT id FROM reviews WHERE listing_id = ? AND student_id = ?',
      [listing_id, req.user.id]
    );
    if (existing) {
      return res.status(409).json({ message: 'You have already reviewed this listing' });
    }

    await db.query(
      `INSERT INTO reviews (listing_id, student_id, rating, body)
       VALUES (?, ?, ?, ?)`,
      [listing_id, req.user.id, rating, body || null]
    );

    res.status(201).json({ message: 'Review submitted successfully' });

  } catch (err) {
    console.error('createReview error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// ─── GET REVIEWS FOR A LISTING ───────────────────────────────
const getReviewsByListing = async (req, res) => {
  try {
    const { listing_id } = req.params;

    const [reviews] = await db.query(`
      SELECT
        r.id, r.rating, r.body, r.verified_stay, r.created_at,
        u.name AS reviewer_name, u.avatar AS reviewer_avatar
      FROM reviews r
      JOIN users u ON r.student_id = u.id
      WHERE r.listing_id = ?
      ORDER BY r.created_at DESC
    `, [listing_id]);

    res.json({ reviews });

  } catch (err) {
    console.error('getReviews error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// ─── DELETE REVIEW (owner of review only) ────────────────────
const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;

    const [[review]] = await db.query(
      'SELECT student_id FROM reviews WHERE id = ?', [id]
    );
    if (!review) return res.status(404).json({ message: 'Review not found' });
    if (review.student_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await db.query('DELETE FROM reviews WHERE id = ?', [id]);

    res.json({ message: 'Review deleted' });

  } catch (err) {
    console.error('deleteReview error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { createReview, getReviewsByListing, deleteReview };