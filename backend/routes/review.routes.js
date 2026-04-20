const express = require('express');
const router = express.Router();
const {
  createReview,
  getReviewsByListing,
  deleteReview
} = require('../middleware/review.controller');
const { protect } = require('../middleware/auth.middleware');

// GET /api/reviews/:listing_id
router.get('/:listing_id', getReviewsByListing);

// POST /api/reviews  (student only)
router.post('/', protect, createReview);

// DELETE /api/reviews/:id
router.delete('/:id', protect, deleteReview);

module.exports = router;