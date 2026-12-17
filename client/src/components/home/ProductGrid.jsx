import ProductCard from '@/components/product/ProductCard';

async function fetchProducts(params = '') {
  const url = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/products?${params}`;
  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return [];
    const data = await res.json();
    return data.items || [];
  } catch { return []; }
}

export default async function ProductGrid({ title, params, link }) {
  const items = await fetchProducts(params);
  return (
    <section className="container-x mt-14">
      <div className="flex items-end justify-between">
        <h2 className="text-2xl font-semibold">{title}</h2>
        {link && <a href={link} className="text-sm text-brand-leaf hover:underline">View all →</a>}
      </div>
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        {items.slice(0, 8).map(p => <ProductCard key={p._id} product={p} />)}
      </div>
    </section>
  );
}
