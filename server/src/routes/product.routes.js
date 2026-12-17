const router = require('express').Router();
const c = require('../controllers/product.controller');
const { protect } = require('../middleware/auth');

router.get('/', c.list);
router.get('/search', c.search);
router.get('/:slug', c.bySlug);
router.post('/:slug/reviews', protect, c.addReview);

module.exports = router;
