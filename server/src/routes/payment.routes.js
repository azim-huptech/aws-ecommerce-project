const router = require('express').Router();
const c = require('../controllers/payment.controller');
const { protect } = require('../middleware/auth');

router.post('/create-intent', protect, c.createIntent);
router.post('/verify', protect, c.verify);
// webhook is mounted directly in index.js (needs raw body)

module.exports = router;
