const router = require('express').Router();
const c = require('../controllers/cart.controller');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', c.get);
router.post('/', c.add);
router.put('/', c.update);
router.delete('/:variantId', c.remove);
router.post('/clear', c.clear);

module.exports = router;
