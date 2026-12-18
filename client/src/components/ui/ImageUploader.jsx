'use client';
import { useState } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';

const BASE = process.env.NEXT_PUBLIC_API_URL || '';
const MAX_MB = 5;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

export default function ImageUploader({ value = [], onChange, max = 6 }) {
  const urls = Array.isArray(value) ? value : (value ? String(value).split(',').map(s => s.trim()).filter(Boolean) : []);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const upload = async (files) => {
    setErr('');
    const picked = Array.from(files).slice(0, max - urls.length);
    for (const f of picked) {
      if (!ALLOWED.includes(f.type)) return setErr(`${f.name}: unsupported type`);
      if (f.size > MAX_MB * 1024 * 1024) return setErr(`${f.name}: over ${MAX_MB}MB`);
    }
    const fd = new FormData();
    picked.forEach(f => fd.append('images', f));

    setBusy(true);
    try {
      const res = await fetch(`${BASE}/api/admin/uploads`, { method: 'POST', body: fd, credentials: 'include' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      onChange([...urls, ...data.files.map(f => f.url)]);
    } catch (e) { setErr(e.message); }
    finally { setBusy(false); }
  };

  const remove = (i) => onChange(urls.filter((_, idx) => idx !== i));

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-2">
        {urls.map((u, i) => (
          <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden border border-brand-line">
            <img src={u} alt="" className="w-full h-full object-cover" />
            <button type="button" onClick={() => remove(i)} className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5">
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
        {urls.length < max && (
          <label className={`w-20 h-20 flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-brand-line cursor-pointer text-brand-body hover:border-brand-leaf hover:text-brand-leaf text-[10px] ${busy ? 'opacity-50 pointer-events-none' : ''}`}>
            {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
            <span className="mt-1">{busy ? 'Uploading' : 'Add'}</span>
            <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" className="hidden"
              onChange={e => { if (e.target.files?.length) upload(e.target.files); e.target.value = ''; }} />
          </label>
        )}
      </div>
      <p className="text-xs text-brand-body">JPEG/PNG/WebP/AVIF · up to {MAX_MB}MB · max {max} images</p>
      {err && <p className="text-xs text-red-600 mt-1">{err}</p>}
    </div>
  );
}
