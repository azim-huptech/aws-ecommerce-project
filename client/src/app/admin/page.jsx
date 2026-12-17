'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { inr } from '@/lib/format';

export default function AdminDashboard() {
  const [d, setD] = useState(null);
  useEffect(() => { api.get('/admin/dashboard').then(setD).catch(() => {}); }, []);
  if (!d) return <p>Loading...</p>;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <div className="grid md:grid-cols-4 gap-4">
        <Card label="Total Revenue" value={inr(d.totalRevenue)} />
        <Card label="Orders Today" value={d.ordersToday} />
        <Card label="Total Orders" value={d.totalOrders} />
        <Card label="Low Stock SKUs" value={d.lowStock.length} />
      </div>

      <section className="card p-5">
        <h3 className="font-semibold mb-3">Top Selling</h3>
        <ul className="divide-y divide-brand-line">
          {d.topSelling.map(p => (
            <li key={p._id} className="flex justify-between py-2 text-sm">
              <span>{p.title}</span><span className="text-brand-body">{p.salesCount} sold</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card p-5">
        <h3 className="font-semibold mb-3">Low Stock Alerts</h3>
        {d.lowStock.length === 0 ? <p className="text-sm text-brand-body">All good 👍</p> : (
          <ul className="divide-y divide-brand-line">
            {d.lowStock.map((p, i) => (
              <li key={i} className="flex justify-between py-2 text-sm">
                <span>{p.title} ({p.variant.size})</span>
                <span className="text-red-600 font-medium">{p.variant.stock} left</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Card({ label, value }) {
  return (
    <div className="card p-5">
      <div className="text-xs text-brand-body uppercase tracking-wide">{label}</div>
      <div className="mt-1 text-2xl font-semibold">{value}</div>
    </div>
  );
}
