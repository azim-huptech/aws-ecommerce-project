const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const c = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth');

const authLimiter = rateLimit({ windowMs: 10 * 60 * 1000, max: 20 });

router.post('/signup', authLimiter, c.signup);
router.post('/login', authLimiter, c.login);
router.post('/logout', c.logout);
router.get('/me', protect, c.me);

module.exports = router;
