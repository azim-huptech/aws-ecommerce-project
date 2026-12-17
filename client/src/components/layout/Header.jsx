'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Search, ShoppingBag, User, Leaf, ChevronDown, X } from 'lucide-react';
import { useCart } from '@/store/useCart';
import { useAuth } from '@/store/useAuth';
import { api } from '@/lib/api';

const MEGA = [
  { slug: 'face', label: 'Face', items: ['Face Wash', 'Serum', 'Moisturizer', 'Sunscreen'] },
  { slug: 'hair', label: 'Hair', items: ['Shampoo', 'Hair Oil', 'Hair Mask'] },
  { slug: 'body', label: 'Body', items: ['Body Wash', 'Body Lotion', 'Scrub'] },
  { slug: 'baby', label: 'Baby', items: ['Baby Lotion', 'Baby Shampoo'] },
  { slug: 'combos', label: 'Combos', items: ['Starter Kits', 'Gift Sets'] }
];

export default function Header() {
  const count = useCart(s => s.count());
  const setOpen = useCart(s => s.setOpen);
  const syncCart = useCart(s => s.syncFromServer);
  const user = useAuth(s => s.user);
  const refreshAuth = useAuth(s => s.refresh);

  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => { refreshAuth(); }, [refreshAuth]);
  useEffect(() => { if (user) syncCart(); }, [user, syncCart]);

  useEffect(() => {
    if (!q.trim()) { setResults([]); return; }
    const t = setTimeout(async () => {
      try { const { items } = await api.get(`/products/search?q=${encodeURIComponent(q)}`); setResults(items); }
      catch { setResults([]); }
    }, 220);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-brand-line">
      <div className="container-x flex items-center gap-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl text-brand-leaf">
          <Leaf className="w-6 h-6" /> Pureleaf
        </Link>

        <nav className="hidden lg:flex items-center gap-1 ml-4">
          {MEGA.map(m => (
            <div key={m.slug} className="relative group">
              <Link href={`/categories/${m.slug}`} className="px-3 py-2 text-sm font-medium flex items-center gap-1 hover:text-brand-leaf">
                {m.label} <ChevronDown className="w-3 h-3" />
              </Link>
              <div className="absolute left-0 top-full invisible opacity-0 group-hover:visible group-hover:opacity-100 transition bg-white border border-brand-line rounded-xl shadow-lg p-4 min-w-[220px]">
                {m.items.map(i => (
                  <Link key={i} href={`/categories/${m.slug}?concern=${encodeURIComponent(i)}`} className="block py-1.5 text-sm text-brand-body hover:text-brand-leaf">
                    {i}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="flex-1 max-w-xl relative">
          <div className="flex items-center border border-brand-line rounded-full px-4 py-2 focus-within:border-brand-leaf">
            <Search className="w-4 h-4 text-brand-body" />
            <input
              value={q}
              onChange={e => { setQ(e.target.value); setShowResults(true); }}
              onFocus={() => setShowResults(true)}
              onBlur={() => setTimeout(() => setShowResults(false), 200)}
              placeholder="Search products, ingredients..."
              className="flex-1 bg-transparent outline-none px-3 text-sm"
            />
            {q && <button onClick={() => setQ('')}><X className="w-4 h-4 text-brand-body" /></button>}
          </div>
          {showResults && results.length > 0 && (
            <div className="absolute top-full mt-2 w-full bg-white border border-brand-line rounded-xl shadow-lg overflow-hidden z-10">
              {results.map(p => (
                <Link key={p._id} href={`/product/${p.slug}`} className="flex items-center gap-3 px-3 py-2 hover:bg-brand-mist">
                  <img src={p.images?.[0] || '/img/placeholder.jpg'} alt="" className="w-10 h-10 rounded object-cover" />
                  <div className="text-sm">
                    <div className="font-medium">{p.title}</div>
                    <div className="text-xs text-brand-body">From ₹{p.variants?.[0]?.price}</div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <Link href={user ? '/orders' : '/login'} className="hidden sm:flex items-center gap-1 text-sm hover:text-brand-leaf">
          <User className="w-5 h-5" />
          <span>{user ? user.name.split(' ')[0] : 'Login'}</span>
        </Link>

        <button onClick={() => setOpen(true)} className="relative p-2 hover:text-brand-leaf" aria-label="Open cart">
          <ShoppingBag className="w-6 h-6" />
          {count > 0 && (
            <span className="absolute -top-1 -right-1 bg-brand-leaf text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">{count}</span>
          )}
        </button>
      </div>
    </header>
  );
}
