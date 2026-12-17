'use client';
import Link from 'next/link';
import { X, Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '@/store/useCart';
import { inr } from '@/lib/format';

export default function CartDrawer() {
  const { items, open, setOpen, update, remove, subtotal } = useCart();
  return (
    <>
      <div onClick={() => setOpen(false)} className={`fixed inset-0 bg-black/40 z-50 transition-opacity ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`} />
      <aside className={`fixed right-0 top-0 h-full w-full max-w-md bg-white z-50 shadow-xl flex flex-col transition-transform ${open ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-brand-line">
          <h3 className="font-semibold">Your Cart ({items.length})</h3>
          <button onClick={() => setOpen(false)}><X className="w-5 h-5" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 && <p className="text-center text-brand-body mt-10">Your cart is empty.</p>}
          {items.map(it => (
            <div key={it.variantId} className="flex gap-3 border-b border-brand-line pb-4">
              <img src={it.image || '/img/placeholder.jpg'} alt="" className="w-20 h-20 object-cover rounded" />
              <div className="flex-1">
                <div className="font-medium text-sm">{it.title}</div>
                <div className="text-xs text-brand-body">{it.size}</div>
                <div className="mt-2 flex items-center gap-2">
                  <button onClick={() => update(it.variantId, it.qty - 1)} className="w-7 h-7 border border-brand-line rounded-full flex items-center justify-center"><Minus className="w-3 h-3" /></button>
                  <span className="text-sm w-6 text-center">{it.qty}</span>
                  <button onClick={() => update(it.variantId, it.qty + 1)} className="w-7 h-7 border border-brand-line rounded-full flex items-center justify-center"><Plus className="w-3 h-3" /></button>
                  <button onClick={() => remove(it.variantId)} className="ml-auto text-brand-body hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
              <div className="font-semibold text-sm">{inr(it.price * it.qty)}</div>
            </div>
          ))}
        </div>
        {items.length > 0 && (
          <div className="border-t border-brand-line p-5 space-y-3">
            <div className="flex justify-between font-semibold"><span>Subtotal</span><span>{inr(subtotal())}</span></div>
            <Link href="/checkout" onClick={() => setOpen(false)} className="btn-primary w-full">Checkout</Link>
          </div>
        )}
      </aside>
    </>
  );
}
