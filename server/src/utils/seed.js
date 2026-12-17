require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Category = require('../models/Category');
const Product = require('../models/Product');
const User = require('../models/User');
const Coupon = require('../models/Coupon');

async function run() {
  await connectDB();
  await Promise.all([Category.deleteMany(), Product.deleteMany(), Coupon.deleteMany()]);
  await User.deleteOne({ email: 'admin@skincare.local' });

  const img = (seed) => `https://picsum.photos/seed/${seed}/800/800`;
  const cats = await Category.insertMany([
    { name: 'Face', slug: 'face', order: 1, image: img('face') },
    { name: 'Hair', slug: 'hair', order: 2, image: img('hair') },
    { name: 'Body', slug: 'body', order: 3, image: img('body') },
    { name: 'Baby', slug: 'baby', order: 4, image: img('baby') },
    { name: 'Combos', slug: 'combos', order: 5, image: img('combo') }
  ]);
  const map = Object.fromEntries(cats.map(c => [c.slug, c._id]));

  await Product.insertMany([
    {
      title: 'Vitamin C Daily Glow Face Wash',
      slug: 'vitamin-c-face-wash',
      description: 'Brightens dull skin with Vitamin C + Turmeric. Dermatologically tested. Toxin-free.',
      shortDescription: 'Brightening face wash with Vitamin C',
      howToUse: 'Apply on wet face, massage, rinse. Use twice daily.',
      category: map.face,
      ingredients: ['Vitamin C', 'Turmeric'],
      skinType: ['All'],
      concern: ['Dullness', 'Pigmentation'],
      images: [img('vitc-1'), img('vitc-2')],
      variants: [
        { sku: 'VCFW-100', size: '100ml', price: 249, compareAtPrice: 299, stock: 50, images: [img('vitc-1')] },
        { sku: 'VCFW-250', size: '250ml', price: 499, compareAtPrice: 599, stock: 30, images: [img('vitc-2')] }
      ],
      isFeatured: true, isBestSeller: true
    },
    {
      title: 'Onion Hair Oil for Hair Fall Control',
      slug: 'onion-hair-oil',
      description: 'Reduces hair fall with Onion Oil + Redensyl. 100% toxin-free.',
      category: map.hair,
      ingredients: ['Onion', 'Redensyl'],
      skinType: ['All'],
      concern: ['Hair Fall'],
      images: [img('onion-1')],
      variants: [
        { sku: 'OHO-150', size: '150ml', price: 399, compareAtPrice: 499, stock: 40, images: [img('onion-1')] },
        { sku: 'OHO-250', size: '250ml', price: 599, compareAtPrice: 749, stock: 25, images: [img('onion-2')] }
      ],
      isBestSeller: true
    },
    {
      title: 'Ubtan Body Scrub',
      slug: 'ubtan-body-scrub',
      description: 'Traditional ubtan + walnut granules for smooth, radiant skin.',
      category: map.body,
      ingredients: ['Ubtan', 'Walnut', 'Turmeric'],
      skinType: ['All'],
      images: [img('ubtan-1')],
      variants: [
        { sku: 'UBS-200', size: '200g', price: 349, compareAtPrice: 449, stock: 35, images: [img('ubtan-1')] }
      ],
      isNewLaunch: true
    },
    {
      title: 'Aloe Vera Baby Lotion',
      slug: 'aloe-baby-lotion',
      description: 'Gentle, hypoallergenic baby lotion with Aloe Vera.',
      category: map.baby,
      ingredients: ['Aloe Vera'],
      skinType: ['Sensitive'],
      images: [img('baby-1')],
      variants: [
        { sku: 'ABL-200', size: '200ml', price: 299, compareAtPrice: 349, stock: 60, images: [img('baby-1')] }
      ],
      isFeatured: true
    },
    {
      title: 'Rice Water Face Serum',
      slug: 'rice-water-serum',
      description: 'Lightweight serum with Rice Water + Niacinamide.',
      category: map.face,
      ingredients: ['Rice Water', 'Niacinamide'],
      skinType: ['All'],
      images: [img('rice-1')],
      variants: [
        { sku: 'RWS-30', size: '30ml', price: 549, compareAtPrice: 699, stock: 20, images: [img('rice-1')] }
      ],
      isNewLaunch: true, isBestSeller: true
    },
    {
      title: 'Tea Tree Anti-Acne Combo',
      slug: 'tea-tree-combo',
      description: 'Face wash + spot gel combo for acne-prone skin.',
      category: map.combos,
      ingredients: ['Tea Tree', 'Salicylic Acid'],
      skinType: ['Oily', 'Combination'],
      images: [img('teatree-1')],
      variants: [
        { sku: 'TTC-1', size: 'Combo', price: 699, compareAtPrice: 898, stock: 15, images: [img('teatree-1')] }
      ]
    }
  ]);

  await User.create({ name: 'Admin', email: 'admin@skincare.local', password: 'admin@12345', role: 'admin' });

  await Coupon.insertMany([
    { code: 'WELCOME10', type: 'PERCENTAGE', value: 10, minOrder: 299, maxDiscount: 150, usageLimit: 1000, expiresAt: new Date(Date.now() + 60 * 86400000) },
    { code: 'FLAT100', type: 'FLAT', value: 100, minOrder: 499, usageLimit: 500, expiresAt: new Date(Date.now() + 30 * 86400000) }
  ]);

  console.log('Seed complete. Admin: admin@skincare.local / admin@12345');
  await mongoose.disconnect();
}

run().catch(e => { console.error(e); process.exit(1); });
