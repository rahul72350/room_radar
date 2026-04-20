const express  = require('express');
const router   = express.Router();
const upload   = require('../middleware/upload.middleware');
const { protect } = require('../middleware/auth.middleware');
const {
  getListings,
  getListing,
  createListing,
  getMyListings,
  deleteListing,
} = require('../middleware/listing.controller');

// Public
router.get('/',      getListings);
router.get('/my',    protect, getMyListings);
router.get('/:id',   getListing);

// Owner only
router.post('/',     protect, upload.array('photos', 5), createListing);
router.delete('/:id', protect, deleteListing);

module.exports = router;