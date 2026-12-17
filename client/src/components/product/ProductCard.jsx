'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Star, ShoppingBag } from 'lucide-react';
import { inr, pctOff } from '@/lib/format';
import { useCart } from '@/store/useCart';

export default function ProductCard({ product }) {
  const [vIdx, setVIdx] = useState(0);
  const add = useCart(s => s.add);
  const v = product.variants[vIdx];
  const off = pctOff(v.price, v.compareAtPrice);

  const onAdd = async (e) => {
    e.preventDefault();
    try { await add(product, v, 1); } catch (err) { alert(err.message); }
  };

  return (
    <Link href={`/product/${product.slug}`} className="card overflow-hidden flex flex-col group">
      <div className="relative aspect-square bg-brand-mist overflow-hidden">
        <img src={v.images?.[0] || product.images?.[0] || '/img/placeholder.jpg'} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition" />
        {off > 0 && <span className="absolute top-2 left-2 pill bg-brand-leaf text-white">-{off}% OFF</span>}
        {product.isBestSeller && <span className="absolute top-2 right-2 pill bg-brand-sky text-white">Bestseller</span>}
      </div>
      <div className="p-3 flex-1 flex flex-col">
        <div className="text-sm font-medium line-clamp-2 min-h-[2.5rem]">{product.title}</div>
        <div className="flex items-center gap-1 mt-1 text-xs text-brand-body">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          {product.ratingAvg?.toFixed(1) || '4.5'} <span>({product.ratingCount || 128})</span>
        </div>
        <div className="flex flex-wrap gap-1 mt-2">
          {product.variants.map((x, i) => (
            <button key={x._id} onClick={(e) => { e.preventDefault(); setVIdx(i); }} className={`px-2 py-1 text-xs rounded-full border ${i === vIdx ? 'border-brand-leaf text-brand-leaf bg-brand-leaf/5' : 'border-brand-line text-brand-body'}`}>
              {x.size}
            </button>
          ))}
        </div>
        <div className="mt-2 flex items-end gap-2">
          <span className="font-semibold">{inr(v.price)}</span>
          {v.compareAtPrice > v.price && <span className="text-xs line-through text-brand-body">{inr(v.compareAtPrice)}</span>}
        </div>
        <button onClick={onAdd} disabled={v.stock === 0} className="mt-3 btn-primary w-full !py-2 text-sm disabled:opacity-50">
          <ShoppingBag className="w-4 h-4 mr-1" />{v.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </Link>
  );
}
