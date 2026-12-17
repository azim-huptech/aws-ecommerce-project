'use client';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useCart } from '@/store/useCart';
import { useAuth } from '@/store/useAuth';
import { api } from '@/lib/api';
import { inr } from '@/lib/format';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);

function PayForm({ orderId }) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const clear = useCart(s => s.clear);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const onPay = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setLoading(true); setErr('');
    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}/orders` },
      redirect: 'if_required'
    });
    if (error) { setErr(error.message); setLoading(false); return; }
    if (paymentIntent?.status === 'succeeded') {
      await api.post('/payments/verify', { paymentIntentId: paymentIntent.id });
      await clear();
      router.push(`/orders`);
    } else {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onPay} className="space-y-4">
      <PaymentElement />
      {err && <div className="text-sm text-red-600">{err}</div>}
      <button disabled={!stripe || loading} className="btn-primary w-full">{loading ? 'Processing...' : 'Pay now'}</button>
    </form>
  );
}

export default function CheckoutPage() {
  const router = useRouter();
  const items = useCart(s => s.items);
  const user = useAuth(s => s.user);
  const [coupon, setCoupon] = useState('');
  const [address, setAddress] = useState({ name: '', line1: '', line2: '', city: '', state: '', zip: '', country: 'India', phone: '' });
  const [preview, setPreview] = useState(null);
  const [clientSecret, setClientSecret] = useState('');
  const [orderId, setOrderId] = useState('');
  const [err, setErr] = useState('');

  const cartItems = useMemo(() => items.map(i => ({ productId: i.productId || i.product, variantId: i.variantId, qty: i.qty })), [items]);

  useEffect(() => { if (!user) router.push('/login'); }, [user, router]);

  useEffect(() => {
    if (!cartItems.length) return;
    api.post('/orders/preview', { items: cartItems, couponCode: coupon || undefined })
      .then(setPreview).catch(e => setErr(e.message));
  }, [cartItems, coupon]);

  const startPayment = async () => {
    try {
      setErr('');
      const data = await api.post('/payments/create-intent', {
        items: cartItems, couponCode: coupon || undefined,
        shippingAddress: address
      });
      setClientSecret(data.clientSecret);
      setOrderId(data.orderId);
    } catch (e) { setErr(e.message); }
  };

  if (!items.length) {
    return <div className="container-x py-20 text-center">
      <h1 className="text-2xl font-semibold">Your cart is empty</h1>
    </div>;
  }

  return (
    <div className="container-x py-8 grid lg:grid-cols-[1fr_380px] gap-8">
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">Checkout</h1>

        <section className="card p-5 space-y-3">
          <h3 className="font-semibold">Shipping Address</h3>
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="Full name" className="input col-span-2" value={address.name} onChange={e => setAddress({ ...address, name: e.target.value })} />
            <input required placeholder="Address line 1" className="input col-span-2" value={address.line1} onChange={e => setAddress({ ...address, line1: e.target.value })} />
            <input placeholder="Address line 2" className="input col-span-2" value={address.line2} onChange={e => setAddress({ ...address, line2: e.target.value })} />
            <input required placeholder="City" className="input" value={address.city} onChange={e => setAddress({ ...address, city: e.target.value })} />
            <input required placeholder="State" className="input" value={address.state} onChange={e => setAddress({ ...address, state: e.target.value })} />
            <input required placeholder="ZIP" className="input" value={address.zip} onChange={e => setAddress({ ...address, zip: e.target.value })} />
            <input required placeholder="Phone" className="input" value={address.phone} onChange={e => setAddress({ ...address, phone: e.target.value })} />
          </div>
        </section>

        <section className="card p-5 space-y-3">
          <h3 className="font-semibold">Payment</h3>
          {!clientSecret ? (
            <button onClick={startPayment} disabled={!address.line1 || !address.city} className="btn-primary">Continue to Payment</button>
          ) : (
            <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: 'stripe' } }}>
              <PayForm orderId={orderId} />
            </Elements>
          )}
          {err && <div className="text-sm text-red-600">{err}</div>}
        </section>
      </div>

      <aside className="card p-5 h-fit space-y-4 sticky top-28">
        <h3 className="font-semibold">Order Summary</h3>
        <div className="space-y-2 text-sm">
          {items.map(i => (
            <div key={i.variantId} className="flex justify-between">
              <span>{i.title} × {i.qty}</span>
              <span>{inr((i.price || 0) * i.qty)}</span>
            </div>
          ))}
        </div>
        <div>
          <label className="block text-sm mb-1">Coupon code</label>
          <input className="input" placeholder="WELCOME10" value={coupon} onChange={e => setCoupon(e.target.value.toUpperCase())} />
        </div>
        {preview && (
          <div className="border-t border-brand-line pt-3 text-sm space-y-1">
            <div className="flex justify-between"><span>Subtotal</span><span>{inr(preview.subtotal)}</span></div>
            {preview.discount > 0 && <div className="flex justify-between text-brand-leaf"><span>Discount</span><span>-{inr(preview.discount)}</span></div>}
            <div className="flex justify-between"><span>Shipping</span><span>{preview.shipping ? inr(preview.shipping) : 'FREE'}</span></div>
            <div className="flex justify-between"><span>Tax</span><span>{inr(preview.tax)}</span></div>
            <div className="flex justify-between font-semibold text-base pt-2 border-t border-brand-line"><span>Total</span><span>{inr(preview.total)}</span></div>
          </div>
        )}
      </aside>
    </div>
  );
}
