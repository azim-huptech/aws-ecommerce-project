const Coupon = require('../models/Coupon');

exports.list = async (_req, res, next) => {
  try { res.json({ items: await Coupon.find().sort('-createdAt') }); } catch (e) { next(e); }
};

exports.create = async (req, res, next) => {
  try { res.status(201).json(await Coupon.create({ ...req.body, code: req.body.code?.toUpperCase() })); } catch (e) { next(e); }
};

exports.update = async (req, res, next) => {
  try { res.json(await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true })); } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try { await Coupon.findByIdAndDelete(req.params.id); res.json({ ok: true }); } catch (e) { next(e); }
};

exports.validate = async (req, res, next) => {
  try {
    const { code, subtotal } = req.body;
    const coupon = await Coupon.findOne({ code: String(code || '').toUpperCase() });
    if (!coupon) return res.status(404).json({ error: 'Invalid coupon' });
    const discount = coupon.compute(Number(subtotal));
    res.json({ code: coupon.code, type: coupon.type, value: coupon.value, discount });
  } catch (e) { res.status(400).json({ error: e.message }); }
};
