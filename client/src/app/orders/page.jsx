'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from '@/store/useAuth';
import { inr } from '@/lib/format';

const STATUS_COLOR = {
  Pending: 'bg-gray-100 text-gray-700',
  Processing: 'bg-amber-100 text-amber-700',
  Shipped: 'bg-sky-100 text-sky-700',
  Delivered: 'bg-emerald-100 text-emerald-700',
  Cancelled: 'bg-red-100 text-red-700'
};

export default function OrdersPage() {
  const router = useRouter();
  const user = useAuth(s => s.user);
  const logout = useAuth(s => s.logout);
  const [orders, setOrders] = useState([]);

  useEffect(() => { if (!user) router.push('/login'); }, [user, router]);
  useEffect(() => { api.get('/orders').then(d => setOrders(d.items || [])); }, []);

  return (
    <div className="container-x py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">My Orders</h1>
        <button onClick={async () => { await logout(); router.push('/'); }} className="btn-outline">Logout</button>
      </div>
      {orders.length === 0 ? (
        <p className="mt-10 text-brand-body">You haven't placed any orders yet.</p>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map(o => (
            <div key={o._id} className="card p-5">
              <div className="flex items-start justify-between flex-wrap gap-2">
                <div>
                  <div className="font-medium">Order #{o._id.slice(-8).toUpperCase()}</div>
                  <div className="text-xs text-brand-body">{new Date(o.createdAt).toLocaleString()}</div>
                </div>
                <div className="flex gap-2">
                  <span className={`pill ${STATUS_COLOR[o.fulfillmentStatus]}`}>{o.fulfillmentStatus}</span>
                  <span className="pill bg-brand-mist border border-brand-line">{o.paymentStatus}</span>
                </div>
              </div>
              <div className="mt-3 text-sm space-y-1">
                {o.items.map((it, i) => (
                  <div key={i} className="flex justify-between">
                    <span>{it.title} ({it.size}) × {it.qty}</span>
                    <span>{inr(it.price * it.qty)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 pt-3 border-t border-brand-line flex justify-between font-semibold">
                <span>Total</span><span>{inr(o.total)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
