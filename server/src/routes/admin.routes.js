const router = require('express').Router();
const c = require('../controllers/admin.controller');
const upload = require('../controllers/upload.controller');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

router.get('/dashboard', c.dashboard);
router.get('/users', c.listUsers);

router.get('/products', c.listProducts);
router.post('/products', c.createProduct);
router.put('/products/:id', c.updateProduct);
router.delete('/products/:id', c.deleteProduct);
router.post('/products/bulk-stock', c.bulkStock);

router.get('/orders', c.listOrders);
router.put('/orders/:id', c.updateOrder);

router.post('/uploads', (req, res, next) => {
  upload.middleware(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message });
    upload.upload(req, res, next);
  });
});
router.delete('/uploads', upload.remove);

module.exports = router;
