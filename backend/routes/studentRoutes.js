const express = require('express');
const router = express.Router();
const { getDashboard } = require('../controllers/studentController');
const { protect, authorize } = require('../middlewares/auth');

router.use(protect, authorize('student'));

router.get('/dashboard', getDashboard);

module.exports = router;
