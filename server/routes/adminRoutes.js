const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

router.post('/broadcast', adminController.sendBroadcast);

module.exports = router;
