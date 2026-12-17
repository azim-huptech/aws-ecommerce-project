const Order = require('../models/Order');
const { buildTotals, restoreStock } = require('../services/order.service');

exports.listMine = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort('-createdAt');
    res.json({ items: orders });
  } catch (e) { next(e); }
};

exports.getMine = async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ error: 'Not found' });
    res.json({ order });
  } catch (e) { next(e); }
};

exports.preview = async (req, res, next) => {
  try {
    const { items, couponCode } = req.body;
    const totals = await buildTotals(items, couponCode);
    res.json(totals);
  } catch (e) { next(e); }
};

exports.cancelMine = async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.status(404).json({ error: 'Not found' });
    if (!['Pending', 'Processing'].includes(order.fulfillmentStatus)) return res.status(400).json({ error: 'Cannot cancel' });
    order.fulfillmentStatus = 'Cancelled';
    if (order.stockDeducted) { await restoreStock(order); order.stockDeducted = false; }
    await order.save();
    res.json({ order });
  } catch (e) { next(e); }
};
