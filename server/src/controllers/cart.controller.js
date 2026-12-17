const Cart = require('../models/Cart');
const Product = require('../models/Product');

async function hydrate(cart) {
  const populated = await cart.populate('items.product');
  return populated.items.map(it => {
    const v = it.product?.variants.id(it.variantId);
    return {
      product: it.product?._id,
      slug: it.product?.slug,
      title: it.product?.title,
      image: v?.images?.[0] || it.product?.images?.[0],
      variantId: it.variantId,
      size: v?.size,
      sku: v?.sku,
      price: v?.price,
      stock: v?.stock,
      qty: it.qty
    };
  }).filter(i => i.price != null);
}

exports.get = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }) || await Cart.create({ user: req.user._id, items: [] });
    res.json({ items: await hydrate(cart) });
  } catch (e) { next(e); }
};

exports.add = async (req, res, next) => {
  try {
    const { productId, variantId, qty = 1 } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    const v = product.variants.id(variantId);
    if (!v) return res.status(404).json({ error: 'Variant not found' });
    const cart = await Cart.findOne({ user: req.user._id }) || new Cart({ user: req.user._id, items: [] });
    const existing = cart.items.find(i => i.product.equals(productId) && String(i.variantId) === String(variantId));
    const newQty = (existing?.qty || 0) + qty;
    if (newQty > v.stock) return res.status(400).json({ error: `Only ${v.stock} in stock` });
    if (existing) existing.qty = newQty;
    else cart.items.push({ product: productId, variantId, qty });
    await cart.save();
    res.json({ items: await hydrate(cart) });
  } catch (e) { next(e); }
};

exports.update = async (req, res, next) => {
  try {
    const { variantId, qty } = req.body;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ error: 'Cart empty' });
    const item = cart.items.find(i => String(i.variantId) === String(variantId));
    if (!item) return res.status(404).json({ error: 'Item not in cart' });
    if (qty <= 0) cart.items = cart.items.filter(i => String(i.variantId) !== String(variantId));
    else {
      const product = await Product.findById(item.product);
      const v = product.variants.id(item.variantId);
      if (qty > v.stock) return res.status(400).json({ error: `Only ${v.stock} in stock` });
      item.qty = qty;
    }
    await cart.save();
    res.json({ items: await hydrate(cart) });
  } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.json({ items: [] });
    cart.items = cart.items.filter(i => String(i.variantId) !== String(req.params.variantId));
    await cart.save();
    res.json({ items: await hydrate(cart) });
  } catch (e) { next(e); }
};

exports.clear = async (req, res, next) => {
  try {
    await Cart.updateOne({ user: req.user._id }, { items: [] }, { upsert: true });
    res.json({ items: [] });
  } catch (e) { next(e); }
};

exports.hydrate = hydrate;
