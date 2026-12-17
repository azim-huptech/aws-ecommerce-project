const router = require('express').Router();
const c = require('../controllers/order.controller');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', c.listMine);
router.post('/preview', c.preview);
router.get('/:id', c.getMine);
router.post('/:id/cancel', c.cancelMine);

module.exports = router;
