const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const { restoreStock } = require('../services/order.service');

exports.dashboard = async (_req, res, next) => {
  try {
    const startOfToday = new Date(); startOfToday.setHours(0, 0, 0, 0);
    const [revenueAgg, ordersToday, lowStock, topSelling, totalOrders] = await Promise.all([
      Order.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
      Order.countDocuments({ createdAt: { $gte: startOfToday } }),
      Product.aggregate([
        { $unwind: '$variants' },
        { $match: { 'variants.stock': { $lt: 10 } } },
        { $project: { title: 1, slug: 1, variant: '$variants' } },
        { $limit: 20 }
      ]),
      Product.find().sort('-salesCount').limit(5).select('title slug salesCount ratingAvg images'),
      Order.countDocuments()
    ]);
    res.json({
      totalRevenue: revenueAgg[0]?.total || 0,
      ordersToday,
      totalOrders,
      lowStock,
      topSelling
    });
  } catch (e) { next(e); }
};

// Products
exports.createProduct = async (req, res, next) => { try { res.status(201).json(await Product.create(req.body)); } catch (e) { next(e); } };
exports.listProducts = async (_req, res, next) => { try { res.json({ items: await Product.find().sort('-createdAt') }); } catch (e) { next(e); } };
exports.updateProduct = async (req, res, next) => { try { res.json(await Product.findByIdAndUpdate(req.params.id, req.body, { new: true })); } catch (e) { next(e); } };
exports.deleteProduct = async (req, res, next) => { try { await Product.findByIdAndDelete(req.params.id); res.json({ ok: true }); } catch (e) { next(e); } };

exports.bulkStock = async (req, res, next) => {
  try {
    const updates = req.body.updates || [];
    for (const u of updates) {
      await Product.updateOne(
        { _id: u.productId, 'variants._id': u.variantId },
        { $set: { 'variants.$.stock': u.stock } }
      );
    }
    res.json({ ok: true, updated: updates.length });
  } catch (e) { next(e); }
};

// Orders
exports.listOrders = async (req, res, next) => {
  try {
    const { status, paymentStatus } = req.query;
    const filter = {};
    if (status) filter.fulfillmentStatus = status;
    if (paymentStatus) filter.paymentStatus = paymentStatus;
    const items = await Order.find(filter).sort('-createdAt').populate('user', 'name email');
    res.json({ items });
  } catch (e) { next(e); }
};

exports.updateOrder = async (req, res, next) => {
  try {
    const { fulfillmentStatus, tracking } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Not found' });
    const wasCancelled = order.fulfillmentStatus === 'Cancelled';
    if (fulfillmentStatus) order.fulfillmentStatus = fulfillmentStatus;
    if (tracking) order.tracking = tracking;
    if (!wasCancelled && fulfillmentStatus === 'Cancelled' && order.stockDeducted) {
      await restoreStock(order);
      order.stockDeducted = false;
    }
    await order.save();
    res.json({ order });
  } catch (e) { next(e); }
};

exports.listUsers = async (_req, res, next) => {
  try { res.json({ items: await User.find().select('-password') }); } catch (e) { next(e); }
};
