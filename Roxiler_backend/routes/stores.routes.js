const express = require('express');
const router = express.Router();
const { authenticate } = require('../auth/auth.middleware');
const storeCtrl = require('../controllers/store.controller');

router.get('/', authenticate, storeCtrl.listStoresForUser);
router.get('/:id', authenticate, storeCtrl.getStore);

module.exports = router;
