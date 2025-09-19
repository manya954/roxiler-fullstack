const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../auth/auth.middleware');
const ratingCtrl = require('../controllers/rating.controller');

router.post('/', authenticate, ratingCtrl.submitRating);

// Owner-only endpoint to get rating details for their stores
router.get('/owner', authenticate, authorize('store_owner'), ratingCtrl.ratingsForOwner);

module.exports = router;
