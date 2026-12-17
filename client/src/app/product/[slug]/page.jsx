'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Star, ShieldCheck, Leaf, TreePine, ChevronDown, ChevronUp } from 'lucide-react';
import { api } from '@/lib/api';
import { inr, pctOff } from '@/lib/format';
import { useCart } from '@/store/useCart';
import ProductCard from '@/components/product/ProductCard';

export default function ProductDetail() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [vIdx, setVIdx] = useState(0);
  const [imgIdx, setImgIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [howToOpen, setHowToOpen] = useState(false);
  const add = useCart(s => s.add);

  useEffect(() => {
    api.get(`/products/${slug}`).then(d => {
      setProduct(d.product);
      setRelated(d.related || []);
      setVIdx(0); setImgIdx(0);
    });
  }, [slug]);

  if (!product) return <div className="container-x py-20 text-center">Loading...</div>;
  const v = product.variants[vIdx];
  const off = pctOff(v.price, v.compareAtPrice);
  const images = v.images?.length ? v.images : product.images;

  const onAdd = async () => {
    try { await add(product, v, qty); } catch (e) { alert(e.message); }
  };

  return (
    <div className="container-x py-8">
      <div className="grid md:grid-cols-2 gap-10">
        <div>
          <div className="aspect-square bg-brand-mist rounded-xl overflow-hidden">
            <img src={images[imgIdx] || '/img/placeholder.jpg'} alt={product.title} className="w-full h-full object-cover" />
          </div>
          <div className="mt-3 flex gap-2">
            {images.map((im, i) => (
              <button key={i} onClick={() => setImgIdx(i)} className={`w-20 h-20 rounded-lg overflow-hidden border-2 ${i === imgIdx ? 'border-brand-leaf' : 'border-brand-line'}`}>
                <img src={im} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <h1 className="text-3xl font-semibold">{product.title}</h1>
          <div className="flex items-center gap-2 mt-2">
            <div className="flex">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`w-4 h-4 ${i < Math.round(product.ratingAvg || 4.5) ? 'fill-amber-400 text-amber-400' : 'text-brand-line'}`} />)}</div>
            <span className="text-sm text-brand-body">{product.ratingAvg?.toFixed(1) || '4.5'} ({product.ratingCount || 128} reviews)</span>
          </div>

          <div className="mt-4 flex items-end gap-3">
            <span className="text-3xl font-bold">{inr(v.price)}</span>
            {v.compareAtPrice > v.price && <>
              <span className="text-lg line-through text-brand-body">{inr(v.compareAtPrice)}</span>
              <span className="pill bg-brand-leaf text-white">-{off}% OFF</span>
            </>}
          </div>
          <div className="text-xs text-brand-body mt-1">Inclusive of all taxes</div>

          <div className="mt-6">
            <div className="text-sm font-medium mb-2">Size: <span className="text-brand-body">{v.size}</span></div>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((x, i) => (
                <button key={x._id} onClick={() => { setVIdx(i); setImgIdx(0); }} className={`px-4 py-2 rounded-full border text-sm ${i === vIdx ? 'border-brand-leaf text-brand-leaf bg-brand-leaf/5' : 'border-brand-line'}`}>
                  {x.size}
                </button>
              ))}
            </div>
            <div className={`mt-2 text-sm ${v.stock === 0 ? 'text-red-600' : v.stock < 10 ? 'text-amber-600' : 'text-brand-leaf'}`}>
              {v.stock === 0 ? 'Out of Stock' : v.stock < 10 ? `Hurry, only ${v.stock} left!` : 'In Stock'}
            </div>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex items-center border border-brand-line rounded-full">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-4 py-2">−</button>
              <span className="px-3 min-w-[2rem] text-center">{qty}</span>
              <button onClick={() => setQty(Math.min(v.stock, qty + 1))} className="px-4 py-2">+</button>
            </div>
            <button onClick={onAdd} disabled={v.stock === 0} className="btn-primary flex-1 disabled:opacity-50">
              {v.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-2 text-center text-xs">
            <div className="p-3 border border-brand-line rounded-lg"><Leaf className="w-5 h-5 mx-auto text-brand-leaf" /><div className="mt-1">Toxin-Free</div></div>
            <div className="p-3 border border-brand-line rounded-lg"><ShieldCheck className="w-5 h-5 mx-auto text-brand-sky" /><div className="mt-1">Dermat Tested</div></div>
            <div className="p-3 border border-brand-line rounded-lg"><TreePine className="w-5 h-5 mx-auto text-brand-leaf" /><div className="mt-1">Plant a Tree</div></div>
          </div>

          <div className="mt-6 space-y-3">
            <p className="text-brand-body">{product.description}</p>

            {product.ingredients?.length > 0 && (
              <div>
                <h3 className="font-semibold mb-2">Key Ingredients</h3>
                <div className="flex flex-wrap gap-2">
                  {product.ingredients.map(i => <span key={i} className="pill bg-brand-mist border border-brand-line">{i}</span>)}
                </div>
              </div>
            )}

            {product.howToUse && (
              <div className="border-t border-brand-line pt-3">
                <button onClick={() => setHowToOpen(x => !x)} className="flex w-full items-center justify-between font-semibold">
                  How to Use {howToOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {howToOpen && <p className="mt-2 text-sm text-brand-body">{product.howToUse}</p>}
              </div>
            )}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-semibold">You may also like</h2>
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            {related.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
