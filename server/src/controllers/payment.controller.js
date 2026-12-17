const Stripe = require('stripe');
const Order = require('../models/Order');
const Coupon = require('../models/Coupon');
const { buildTotals, atomicDeductStock } = require('../services/order.service');

const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

exports.createIntent = async (req, res, next) => {
  try {
    const { items, couponCode, shippingAddress } = req.body;
    if (!shippingAddress?.line1 || !shippingAddress?.city) return res.status(400).json({ error: 'Address required' });

    const totals = await buildTotals(items, couponCode);

    const order = await Order.create({
      user: req.user._id,
      items: totals.lineItems,
      shippingAddress,
      subtotal: totals.subtotal,
      discount: totals.discount,
      shipping: totals.shipping,
      tax: totals.tax,
      total: totals.total,
      couponCode: totals.coupon?.code,
      currency: 'inr',
      paymentStatus: 'pending'
    });

    const intent = await stripe.paymentIntents.create({
      amount: Math.round(totals.total * 100),
      currency: 'inr',
      metadata: { orderId: String(order._id), userId: String(req.user._id) },
      automatic_payment_methods: { enabled: true }
    });

    order.stripePaymentIntentId = intent.id;
    await order.save();

    res.json({ clientSecret: intent.client_secret, orderId: order._id, totals });
  } catch (e) { next(e); }
};

async function finalizeOrder(paymentIntent) {
  const order = await Order.findOne({ stripePaymentIntentId: paymentIntent.id });
  if (!order || order.paymentStatus === 'paid' || order.stockDeducted) return;
  await atomicDeductStock(order);
  order.stockDeducted = true;
  order.paymentStatus = 'paid';
  order.fulfillmentStatus = 'Processing';
  await order.save();
  if (order.couponCode) {
    await Coupon.updateOne({ code: order.couponCode }, { $inc: { usedCount: 1 } });
  }
}

exports.webhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
  try {
    if (event.type === 'payment_intent.succeeded') {
      await finalizeOrder(event.data.object);
    } else if (event.type === 'payment_intent.payment_failed') {
      await Order.updateOne({ stripePaymentIntentId: event.data.object.id }, { paymentStatus: 'failed' });
    }
    res.json({ received: true });
  } catch (e) {
    console.error('Webhook handler error', e);
    res.status(500).json({ error: 'handler-failed' });
  }
};

exports.verify = async (req, res, next) => {
  try {
    const { paymentIntentId } = req.body;
    const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (intent.status === 'succeeded') await finalizeOrder(intent);
    const order = await Order.findOne({ stripePaymentIntentId: paymentIntentId, user: req.user._id });
    res.json({ status: intent.status, order });
  } catch (e) { next(e); }
};
