const router = require('express').Router();
const c = require('../controllers/coupon.controller');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/validate', protect, c.validate);
router.get('/', protect, adminOnly, c.list);
router.post('/', protect, adminOnly, c.create);
router.put('/:id', protect, adminOnly, c.update);
router.delete('/:id', protect, adminOnly, c.remove);

module.exports = router;
