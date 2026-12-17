'use client';
import { useState } from 'react';
import { api } from '@/lib/api';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    try {
      await api.post('/contact', form);
      setStatus('sent'); setForm({ name: '', email: '', message: '' });
    } catch (err) { setStatus(err.message); }
  };

  return (
    <div className="container-x py-12 grid md:grid-cols-2 gap-10">
      <div>
        <h1 className="text-3xl font-bold">We'd love to hear from you</h1>
        <p className="mt-3 text-brand-body">Questions about ingredients, orders, or wholesale? Our team replies within 24 hours.</p>
        <div className="mt-6 space-y-2 text-sm text-brand-body">
          <div><b className="text-brand-ink">Email:</b> care@pureleaf.example</div>
          <div><b className="text-brand-ink">Phone:</b> +91 90000 00000</div>
          <div><b className="text-brand-ink">Hours:</b> Mon – Sat, 10am – 7pm IST</div>
        </div>
      </div>
      <form onSubmit={onSubmit} className="card p-6 space-y-4">
        <input required placeholder="Your name" className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
        <input required type="email" placeholder="Email" className="input" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
        <textarea required rows={5} placeholder="Message" className="input resize-none" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} />
        <button disabled={status === 'sending'} className="btn-primary w-full">{status === 'sending' ? 'Sending...' : 'Send message'}</button>
        {status === 'sent' && <p className="text-brand-leaf text-sm">Thanks! We'll be in touch.</p>}
        {status && status !== 'sent' && status !== 'sending' && <p className="text-red-600 text-sm">{status}</p>}
      </form>
    </div>
  );
}
