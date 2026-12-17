const Product = require('../models/Product');
const Category = require('../models/Category');

exports.list = async (req, res, next) => {
  try {
    const { q, category, ingredient, skinType, minPrice, maxPrice, sort = '-createdAt', page = 1, limit = 20, featured, bestseller, newLaunch } = req.query;
    const filter = { isActive: true };
    if (q) filter.$text = { $search: q };
    if (category) {
      const cat = await Category.findOne({ slug: category });
      if (cat) filter.category = cat._id;
    }
    if (ingredient) filter.ingredients = { $in: String(ingredient).split(',') };
    if (skinType) filter.skinType = { $in: String(skinType).split(',') };
    if (featured === 'true') filter.isFeatured = true;
    if (bestseller === 'true') filter.isBestSeller = true;
    if (newLaunch === 'true') filter.isNewLaunch = true;
    if (minPrice || maxPrice) {
      filter['variants.price'] = {};
      if (minPrice) filter['variants.price'].$gte = Number(minPrice);
      if (maxPrice) filter['variants.price'].$lte = Number(maxPrice);
    }

    const sortMap = {
      'price-asc': { 'variants.0.price': 1 },
      'price-desc': { 'variants.0.price': -1 },
      'bestselling': { salesCount: -1 },
      '-createdAt': { createdAt: -1 },
      'rating': { ratingAvg: -1 }
    };
    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      Product.find(filter).sort(sortMap[sort] || sortMap['-createdAt']).skip(skip).limit(Number(limit)).populate('category', 'name slug'),
      Product.countDocuments(filter)
    ]);
    res.json({ items, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (e) { next(e); }
};

exports.bySlug = async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug, isActive: true }).populate('category', 'name slug');
    if (!product) return res.status(404).json({ error: 'Not found' });
    const related = await Product.find({ category: product.category, _id: { $ne: product._id }, isActive: true }).limit(4);
    res.json({ product, related });
  } catch (e) { next(e); }
};

exports.search = async (req, res, next) => {
  try {
    const { q = '' } = req.query;
    if (!q.trim()) return res.json({ items: [] });
    const items = await Product.find({ isActive: true, $text: { $search: q } }).limit(8).select('title slug images variants');
    res.json({ items });
  } catch (e) { next(e); }
};

exports.addReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findOne({ slug: req.params.slug });
    if (!product) return res.status(404).json({ error: 'Not found' });
    if (product.reviews.some(r => r.user.equals(req.user._id))) return res.status(409).json({ error: 'Already reviewed' });
    product.reviews.push({ user: req.user._id, name: req.user.name, rating, comment });
    product.recomputeRating();
    await product.save();
    res.json({ ok: true, product });
  } catch (e) { next(e); }
};
