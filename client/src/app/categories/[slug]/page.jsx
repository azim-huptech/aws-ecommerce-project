'use client';
import { Suspense, useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import ProductCard from '@/components/product/ProductCard';

function CategoryInner() {
  const { slug } = useParams();
  const router = useRouter();
  const sp = useSearchParams();
  const [items, setItems] = useState([]);
  const params = Object.fromEntries(sp.entries());
  const set = (k, v) => {
    const next = new URLSearchParams(sp.toString());
    if (!v) next.delete(k); else next.set(k, v);
    router.replace(`?${next.toString()}`);
  };
  useEffect(() => {
    const qs = new URLSearchParams(sp.toString());
    qs.set('category', slug);
    api.get(`/products?${qs.toString()}`).then(d => setItems(d.items || []));
  }, [sp, slug]);

  return (
    <div className="container-x py-8">
      <h1 className="text-3xl font-semibold capitalize">{slug}</h1>
      <p className="text-brand-body mt-1">Explore our {slug} collection — clean, natural, dermatologically tested.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <select onChange={e => set('sort', e.target.value)} className="input !w-auto" defaultValue={params.sort || '-createdAt'}>
          <option value="-createdAt">Newest</option>
          <option value="bestselling">Best Selling</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
        </select>
      </div>
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        {items.map(p => <ProductCard key={p._id} product={p} />)}
      </div>
    </div>
  );
}

export default function CategoryPage() {
  return <Suspense><CategoryInner /></Suspense>;
}
