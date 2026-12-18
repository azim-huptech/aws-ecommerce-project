'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { inr } from '@/lib/format';
import ImageUploader from '@/components/ui/ImageUploader';

const EMPTY = {
  title: '', slug: '', description: '', category: '', ingredients: '',
  images: [], isFeatured: false, isBestSeller: false, isNewLaunch: false,
  variants: [{ sku: '', size: '', price: 0, compareAtPrice: 0, stock: 0, images: [] }]
};

export default function AdminProducts() {
  const [items, setItems] = useState([]);
  const [cats, setCats] = useState([]);
  const [editing, setEditing] = useState(null);

  const load = () => api.get('/admin/products').then(d => setItems(d.items || []));
  useEffect(() => { load(); api.get('/categories').then(d => setCats(d.items || [])); }, []);

  const save = async (e) => {
    e.preventDefault();
    const payload = {
      ...editing,
      ingredients: typeof editing.ingredients === 'string'
        ? editing.ingredients.split(',').map(s => s.trim()).filter(Boolean)
        : editing.ingredients
    };
    if (editing._id) await api.put(`/admin/products/${editing._id}`, payload);
    else await api.post('/admin/products', payload);
    setEditing(null); load();
  };

  const remove = async (id) => {
    if (!confirm('Delete product?')) return;
    await api.del(`/admin/products/${id}`); load();
  };

  const bulkSave = async () => {
    const updates = items.flatMap(p => p.variants.map(v => ({ productId: p._id, variantId: v._id, stock: v.stock })));
    await api.post('/admin/products/bulk-stock', { updates });
    alert('Stock updated');
  };

  const openEdit = (p) => setEditing({
    ...p,
    ingredients: p.ingredients.join(','),
    images: p.images || [],
    variants: p.variants.map(v => ({ ...v, images: v.images || [] }))
  });

  const patchVariant = (i, patch) => {
    const n = [...editing.variants];
    n[i] = { ...n[i], ...patch };
    setEditing({ ...editing, variants: n });
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">Products</h1>
        <div className="flex gap-2">
          <button onClick={bulkSave} className="btn-outline">Save Bulk Stock</button>
          <button onClick={() => setEditing(JSON.parse(JSON.stringify(EMPTY)))} className="btn-primary">+ New Product</button>
        </div>
      </div>

      <table className="w-full text-sm">
        <thead className="text-left bg-brand-mist">
          <tr><th className="p-2">Image</th><th>Title</th><th>Variants / Stock</th><th>Flags</th><th></th></tr>
        </thead>
        <tbody>
          {items.map(p => (
            <tr key={p._id} className="border-b border-brand-line">
              <td className="p-2">
                {p.images?.[0] ? <img src={p.images[0]} alt="" className="w-12 h-12 rounded object-cover" /> : <div className="w-12 h-12 bg-brand-mist rounded" />}
              </td>
              <td className="font-medium">{p.title}</td>
              <td>
                {p.variants.map((v, idx) => (
                  <div key={v._id} className="flex items-center gap-2 text-xs">
                    {v.size} · {inr(v.price)} ·
                    <input type="number" value={v.stock} onChange={e => {
                      const next = [...items];
                      const target = next.find(x => x._id === p._id);
                      target.variants[idx].stock = Number(e.target.value);
                      setItems(next);
                    }} className="w-20 border border-brand-line rounded px-1" />
                  </div>
                ))}
              </td>
              <td className="text-xs">
                {p.isBestSeller && <span className="pill bg-brand-leaf text-white mr-1">Best</span>}
                {p.isNewLaunch && <span className="pill bg-brand-sky text-white mr-1">New</span>}
                {p.isFeatured && <span className="pill bg-amber-400 text-white">Feat</span>}
              </td>
              <td className="text-right">
                <button onClick={() => openEdit(p)} className="text-brand-leaf text-sm mr-2">Edit</button>
                <button onClick={() => remove(p._id)} className="text-red-600 text-sm">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {editing && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setEditing(null)}>
          <form onClick={e => e.stopPropagation()} onSubmit={save} className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto space-y-3">
            <h2 className="font-semibold text-lg">{editing._id ? 'Edit' : 'New'} Product</h2>

            <input required placeholder="Title" className="input" value={editing.title} onChange={e => setEditing({ ...editing, title: e.target.value })} />
            <input required placeholder="Slug" className="input" value={editing.slug} onChange={e => setEditing({ ...editing, slug: e.target.value })} />
            <textarea required rows={3} placeholder="Description" className="input" value={editing.description} onChange={e => setEditing({ ...editing, description: e.target.value })} />
            <select className="input" value={editing.category?._id || editing.category || ''} onChange={e => setEditing({ ...editing, category: e.target.value })}>
              <option value="">— Category —</option>
              {cats.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            <input placeholder="Ingredients (comma-separated)" className="input" value={editing.ingredients} onChange={e => setEditing({ ...editing, ingredients: e.target.value })} />

            <div>
              <div className="font-semibold mb-1 text-sm">Product Images</div>
              <ImageUploader value={editing.images} onChange={imgs => setEditing({ ...editing, images: imgs })} max={6} />
            </div>

            <div className="flex gap-4 text-sm">
              <label><input type="checkbox" checked={editing.isFeatured} onChange={e => setEditing({ ...editing, isFeatured: e.target.checked })} /> Featured</label>
              <label><input type="checkbox" checked={editing.isBestSeller} onChange={e => setEditing({ ...editing, isBestSeller: e.target.checked })} /> Best Seller</label>
              <label><input type="checkbox" checked={editing.isNewLaunch} onChange={e => setEditing({ ...editing, isNewLaunch: e.target.checked })} /> New Launch</label>
            </div>

            <div>
              <div className="font-semibold mb-2">Variants</div>
              {editing.variants.map((v, i) => (
                <div key={i} className="border border-brand-line rounded-lg p-3 mb-3 space-y-2">
                  <div className="grid grid-cols-5 gap-2">
                    <input required placeholder="SKU" className="input col-span-2" value={v.sku} onChange={e => patchVariant(i, { sku: e.target.value })} />
                    <input required placeholder="Size" className="input" value={v.size} onChange={e => patchVariant(i, { size: e.target.value })} />
                    <input required type="number" placeholder="Price" className="input" value={v.price} onChange={e => patchVariant(i, { price: Number(e.target.value) })} />
                    <input type="number" placeholder="MRP" className="input" value={v.compareAtPrice || 0} onChange={e => patchVariant(i, { compareAtPrice: Number(e.target.value) })} />
                  </div>
                  <div className="grid grid-cols-5 gap-2 items-start">
                    <input required type="number" placeholder="Stock" className="input" value={v.stock} onChange={e => patchVariant(i, { stock: Number(e.target.value) })} />
                    <div className="col-span-4">
                      <div className="text-xs font-medium mb-1">Variant-specific images (optional)</div>
                      <ImageUploader value={v.images} onChange={imgs => patchVariant(i, { images: imgs })} max={3} />
                    </div>
                  </div>
                </div>
              ))}
              <button type="button" onClick={() => setEditing({ ...editing, variants: [...editing.variants, { sku: '', size: '', price: 0, stock: 0, images: [] }] })} className="text-brand-leaf text-sm">+ Add variant</button>
            </div>

            <div className="flex gap-2 justify-end">
              <button type="button" onClick={() => setEditing(null)} className="btn-outline">Cancel</button>
              <button className="btn-primary">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
