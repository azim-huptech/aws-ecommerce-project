const mongoose = require('mongoose');

const CouponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
  type: { type: String, enum: ['PERCENTAGE', 'FLAT'], required: true },
  value: { type: Number, required: true, min: 0 },
  minOrder: { type: Number, default: 0 },
  maxDiscount: { type: Number },
  usageLimit: { type: Number, default: 0 },
  usedCount: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

CouponSchema.methods.compute = function (subtotal) {
  if (!this.isActive) throw new Error('Coupon inactive');
  if (this.expiresAt < new Date()) throw new Error('Coupon expired');
  if (this.usageLimit && this.usedCount >= this.usageLimit) throw new Error('Coupon usage limit reached');
  if (subtotal < this.minOrder) throw new Error(`Minimum order ₹${this.minOrder}`);
  let discount = this.type === 'PERCENTAGE' ? (subtotal * this.value) / 100 : this.value;
  if (this.maxDiscount) discount = Math.min(discount, this.maxDiscount);
  return Math.min(discount, subtotal);
};

module.exports = mongoose.model('Coupon', CouponSchema);
