const Product = require('../models/Product');
const Coupon = require('../models/Coupon');

async function buildTotals(items, couponCode) {
  const lineItems = [];
  let subtotal = 0;
  for (const it of items) {
    const product = await Product.findById(it.productId);
    if (!product || !product.isActive) throw Object.assign(new Error('Product unavailable'), { status: 400 });
    const v = product.variants.id(it.variantId);
    if (!v) throw Object.assign(new Error('Variant unavailable'), { status: 400 });
    if (v.stock < it.qty) throw Object.assign(new Error(`${product.title}: only ${v.stock} in stock`), { status: 400 });
    subtotal += v.price * it.qty;
    lineItems.push({
      product: product._id, variantId: v._id, title: product.title, size: v.size, sku: v.sku,
      image: v.images?.[0] || product.images?.[0], price: v.price, qty: it.qty
    });
  }
  let discount = 0;
  let coupon = null;
  if (couponCode) {
    coupon = await Coupon.findOne({ code: couponCode.toUpperCase() });
    if (!coupon) throw Object.assign(new Error('Invalid coupon'), { status: 400 });
    discount = coupon.compute(subtotal);
  }
  const shipping = subtotal - discount >= 499 ? 0 : 49;
  const tax = Math.round((subtotal - discount) * 0.05);
  const total = Math.max(0, subtotal - discount + shipping + tax);
  return { lineItems, subtotal, discount, shipping, tax, total, coupon };
}

async function atomicDeductStock(order) {
  for (const it of order.items) {
    const result = await Product.updateOne(
      { _id: it.product, 'variants._id': it.variantId, 'variants.stock': { $gte: it.qty } },
      { $inc: { 'variants.$.stock': -it.qty, salesCount: it.qty } }
    );
    if (result.modifiedCount !== 1) {
      throw Object.assign(new Error(`Stock race on ${it.title}`), { status: 409 });
    }
  }
}

async function restoreStock(order) {
  for (const it of order.items) {
    await Product.updateOne(
      { _id: it.product, 'variants._id': it.variantId },
      { $inc: { 'variants.$.stock': it.qty, salesCount: -it.qty } }
    );
  }
}

module.exports = { buildTotals, atomicDeductStock, restoreStock };
