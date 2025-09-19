const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../auth/auth.middleware');
const admin = require('../controllers/admin.controller');

router.use(authenticate, authorize('system_admin'));

router.get('/counts', admin.dashboardCounts);
router.post('/stores', admin.addStore);
router.post('/users', admin.addUser);
router.get('/stores', admin.listStores);
router.get('/users', admin.listUsers);

module.exports = router;
