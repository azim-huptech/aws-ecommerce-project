const mongoose = require('mongoose');

const VariantSchema = new mongoose.Schema({
  sku: { type: String, required: true, unique: true, sparse: true },
  size: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  compareAtPrice: { type: Number, min: 0 },
  stock: { type: Number, required: true, min: 0, default: 0 },
  images: [{ type: String }]
}, { _id: true });

const ReviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: String,
  rating: { type: Number, min: 1, max: 5, required: true },
  comment: { type: String, trim: true }
}, { timestamps: true });

const ProductSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true, index: true },
  description: { type: String, required: true },
  shortDescription: String,
  howToUse: String,
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', index: true },
  ingredients: [{ type: String, index: true }],
  skinType: [{ type: String, enum: ['Oily', 'Dry', 'Combination', 'Normal', 'Sensitive', 'All'] }],
  concern: [String],
  images: [{ type: String }],
  variants: { type: [VariantSchema], validate: v => v.length > 0 },
  ratingAvg: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
  reviews: [ReviewSchema],
  isFeatured: { type: Boolean, default: false, index: true },
  isBestSeller: { type: Boolean, default: false, index: true },
  isNewLaunch: { type: Boolean, default: false, index: true },
  salesCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

ProductSchema.index({ title: 'text', description: 'text', ingredients: 'text' });

ProductSchema.methods.recomputeRating = function () {
  if (!this.reviews.length) { this.ratingAvg = 0; this.ratingCount = 0; return; }
  const sum = this.reviews.reduce((a, r) => a + r.rating, 0);
  this.ratingCount = this.reviews.length;
  this.ratingAvg = Math.round((sum / this.ratingCount) * 10) / 10;
};

module.exports = mongoose.model('Product', ProductSchema);
