'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '@/lib/api';
import { useAuth } from '@/store/useAuth';

const isAuthed = () => !!useAuth.getState().user;

const syncServer = async (items) => {
  if (!isAuthed()) return;
  try {
    await api.post('/cart/clear');
    for (const it of items) {
      await api.post('/cart', { productId: it.productId, variantId: it.variantId, qty: it.qty });
    }
  } catch {}
};

export const useCart = create(persist((set, get) => ({
  items: [],
  open: false,
  setOpen: (open) => set({ open }),
  setItems: (items) => set({ items }),

  // Hydrate local cart from server after login
  syncFromServer: async () => {
    if (!isAuthed()) return;
    try {
      const { items } = await api.get('/cart');
      if (items.length > 0) {
        const normalized = items.map(i => ({
          productId: String(i.product),
          variantId: String(i.variantId),
          slug: i.slug,
          title: i.title,
          image: i.image,
          size: i.size,
          sku: i.sku,
          price: i.price,
          stock: i.stock,
          qty: i.qty
        }));
        set({ items: normalized });
      } else if (get().items.length > 0) {
        // push local guest cart up to server
        await syncServer(get().items);
      }
    } catch {}
  },

  add: async (product, variant, qty = 1) => {
    const items = [...get().items];
    const existing = items.find(i => i.variantId === String(variant._id));
    const nextQty = (existing?.qty || 0) + qty;
    if (nextQty > variant.stock) throw new Error(`Only ${variant.stock} in stock`);
    if (existing) existing.qty = nextQty;
    else items.push({
      productId: String(product._id),
      variantId: String(variant._id),
      slug: product.slug,
      title: product.title,
      image: variant.images?.[0] || product.images?.[0],
      size: variant.size,
      sku: variant.sku,
      price: variant.price,
      stock: variant.stock,
      qty
    });
    set({ items, open: true });
    if (isAuthed()) {
      try { await api.post('/cart', { productId: String(product._id), variantId: String(variant._id), qty }); } catch {}
    }
  },

  update: async (variantId, qty) => {
    let items = get().items;
    if (qty <= 0) items = items.filter(i => i.variantId !== variantId);
    else items = items.map(i => i.variantId === variantId ? { ...i, qty: Math.min(qty, i.stock || qty) } : i);
    set({ items });
    if (isAuthed()) {
      try {
        if (qty <= 0) await api.del(`/cart/${variantId}`);
        else await api.put('/cart', { variantId, qty });
      } catch {}
    }
  },

  remove: async (variantId) => {
    set({ items: get().items.filter(i => i.variantId !== variantId) });
    if (isAuthed()) { try { await api.del(`/cart/${variantId}`); } catch {} }
  },

  clear: async () => {
    set({ items: [] });
    if (isAuthed()) { try { await api.post('/cart/clear'); } catch {} }
  },

  subtotal: () => get().items.reduce((s, i) => s + (i.price || 0) * i.qty, 0),
  count: () => get().items.reduce((s, i) => s + i.qty, 0)
}), { name: 'cart-v2' }));
