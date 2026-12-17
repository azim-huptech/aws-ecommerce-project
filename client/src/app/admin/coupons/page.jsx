'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

export default function AdminCoupons() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ code: '', type: 'PERCENTAGE', value: 10, minOrder: 0, maxDiscount: 0, usageLimit: 100, expiresAt: '' });

  const load = () => api.get('/coupons').then(d => setItems(d.items || []));
  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    await api.post('/coupons', { ...form, expiresAt: new Date(form.expiresAt) });
    setForm({ ...form, code: '' }); load();
  };
  const remove = async (id) => { await api.del(`/coupons/${id}`); load(); };

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">Coupons</h1>
      <form onSubmit={create} className="card p-5 grid md:grid-cols-6 gap-2 mb-6">
        <input required placeholder="Code" className="input" value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} />
        <select className="input" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
          <option value="PERCENTAGE">%</option><option value="FLAT">Flat ₹</option>
        </select>
        <input required type="number" placeholder="Value" className="input" value={form.value} onChange={e => setForm({ ...form, value: Number(e.target.value) })} />
        <input type="number" placeholder="Min Order" className="input" value={form.minOrder} onChange={e => setForm({ ...form, minOrder: Number(e.target.value) })} />
        <input type="number" placeholder="Usage Limit" className="input" value={form.usageLimit} onChange={e => setForm({ ...form, usageLimit: Number(e.target.value) })} />
        <input required type="date" className="input" value={form.expiresAt} onChange={e => setForm({ ...form, expiresAt: e.target.value })} />
        <button className="btn-primary md:col-span-6">Create Coupon</button>
      </form>
      <table className="w-full text-sm">
        <thead className="bg-brand-mist text-left">
          <tr><th className="p-2">Code</th><th>Type</th><th>Value</th><th>Used/Limit</th><th>Expires</th><th></th></tr>
        </thead>
        <tbody>
          {items.map(c => (
            <tr key={c._id} className="border-b border-brand-line">
              <td className="p-2 font-medium">{c.code}</td>
              <td>{c.type}</td>
              <td>{c.value}{c.type === 'PERCENTAGE' ? '%' : '₹'}</td>
              <td>{c.usedCount}/{c.usageLimit || '∞'}</td>
              <td>{new Date(c.expiresAt).toLocaleDateString()}</td>
              <td className="text-right"><button onClick={() => remove(c._id)} className="text-red-600">Delete</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
