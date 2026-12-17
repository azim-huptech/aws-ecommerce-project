'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { inr } from '@/lib/format';

const STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminOrders() {
  const [items, setItems] = useState([]);
  const load = () => api.get('/admin/orders').then(d => setItems(d.items || []));
  useEffect(() => { load(); }, []);

  const update = async (id, body) => { await api.put(`/admin/orders/${id}`, body); load(); };

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">Orders</h1>
      <div className="space-y-3">
        {items.map(o => (
          <div key={o._id} className="card p-4">
            <div className="flex justify-between flex-wrap gap-2 items-start">
              <div>
                <div className="font-medium">#{o._id.slice(-8).toUpperCase()}</div>
                <div className="text-xs text-brand-body">{o.user?.name} · {o.user?.email}</div>
                <div className="text-xs text-brand-body">{new Date(o.createdAt).toLocaleString()}</div>
              </div>
              <div className="text-right">
                <div className="font-semibold">{inr(o.total)}</div>
                <div className="text-xs text-brand-body">Payment: {o.paymentStatus}</div>
                {o.stripePaymentIntentId && <div className="text-xs text-brand-body">{o.stripePaymentIntentId}</div>}
              </div>
            </div>
            <div className="mt-2 text-sm text-brand-body">{o.items.map(i => `${i.title} (${i.size}) × ${i.qty}`).join(', ')}</div>
            <div className="mt-3 flex gap-2 items-center">
              <select value={o.fulfillmentStatus} onChange={e => update(o._id, { fulfillmentStatus: e.target.value })} className="input !w-auto">
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <input placeholder="Tracking #" className="input" defaultValue={o.tracking?.number || ''} onBlur={e => update(o._id, { tracking: { ...o.tracking, number: e.target.value } })} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
