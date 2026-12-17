'use client';
import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import ProductCard from '@/components/product/ProductCard';

const INGREDIENTS = ['Vitamin C', 'Onion', 'Ubtan', 'Rice Water', 'Tea Tree', 'Aloe Vera', 'Turmeric', 'Niacinamide'];
const SKIN = ['Oily', 'Dry', 'Combination', 'Normal', 'Sensitive', 'All'];
const SORTS = [
  { v: '-createdAt', l: 'Newest' },
  { v: 'bestselling', l: 'Best Selling' },
  { v: 'price-asc', l: 'Price: Low to High' },
  { v: 'price-desc', l: 'Price: High to Low' },
  { v: 'rating', l: 'Top Rated' }
];

function Inner({ category }) {
  const router = useRouter();
  const sp = useSearchParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const params = Object.fromEntries(sp.entries());
  const set = (k, v) => {
    const next = new URLSearchParams(sp.toString());
    if (!v) next.delete(k); else next.set(k, v);
    router.replace(`?${next.toString()}`);
  };

  useEffect(() => {
    setLoading(true);
    const qs = new URLSearchParams(sp.toString());
    if (category) qs.set('category', category);
    api.get(`/products?${qs.toString()}`).then(d => setItems(d.items || [])).finally(() => setLoading(false));
  }, [sp, category]);

  return (
    <div className="container-x py-8 grid lg:grid-cols-[260px_1fr] gap-8">
      <aside className="space-y-6">
        <div>
          <h4 className="font-semibold mb-3">Sort</h4>
          <select value={params.sort || '-createdAt'} onChange={e => set('sort', e.target.value)} className="input">
            {SORTS.map(s => <option key={s.v} value={s.v}>{s.l}</option>)}
          </select>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Price</h4>
          <div className="flex gap-2">
            <input type="number" placeholder="Min" defaultValue={params.minPrice || ''} onBlur={e => set('minPrice', e.target.value)} className="input" />
            <input type="number" placeholder="Max" defaultValue={params.maxPrice || ''} onBlur={e => set('maxPrice', e.target.value)} className="input" />
          </div>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Ingredient</h4>
          <div className="space-y-1">
            {INGREDIENTS.map(ing => {
              const active = (params.ingredient || '').split(',').includes(ing);
              return (
                <button key={ing} onClick={() => {
                  const list = new Set((params.ingredient || '').split(',').filter(Boolean));
                  active ? list.delete(ing) : list.add(ing);
                  set('ingredient', [...list].join(','));
                }} className={`block text-sm ${active ? 'text-brand-leaf font-medium' : 'text-brand-body'}`}>
                  {active ? '✓ ' : ''}{ing}
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Skin Type</h4>
          <div className="space-y-1">
            {SKIN.map(s => {
              const active = (params.skinType || '').split(',').includes(s);
              return (
                <button key={s} onClick={() => {
                  const list = new Set((params.skinType || '').split(',').filter(Boolean));
                  active ? list.delete(s) : list.add(s);
                  set('skinType', [...list].join(','));
                }} className={`block text-sm ${active ? 'text-brand-leaf font-medium' : 'text-brand-body'}`}>
                  {active ? '✓ ' : ''}{s}
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      <section>
        <h1 className="text-2xl font-semibold mb-6">{category ? category.toUpperCase() : 'All Products'}</h1>
        {loading && <p className="text-brand-body">Loading...</p>}
        {!loading && items.length === 0 && <p className="text-brand-body">No products match your filters.</p>}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {items.map(p => <ProductCard key={p._id} product={p} />)}
        </div>
      </section>
    </div>
  );
}

export default function CollectionsPage() {
  return <Suspense><Inner /></Suspense>;
}
