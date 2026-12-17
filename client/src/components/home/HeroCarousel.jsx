'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

const SLIDES = [
  { bg: 'from-green-100 to-emerald-50', tag: 'New Launch', title: 'Rice Water Face Serum', desc: 'Lightweight · Brightening · Niacinamide', cta: '/product/rice-water-serum' },
  { bg: 'from-sky-100 to-blue-50', tag: 'Best Seller', title: 'Vitamin C Daily Glow', desc: 'Dermatologically tested, toxin-free', cta: '/product/vitamin-c-face-wash' },
  { bg: 'from-yellow-100 to-amber-50', tag: 'Combo Deal', title: 'Tea Tree Anti-Acne Combo', desc: 'Save 25% on the starter kit', cta: '/product/tea-tree-combo' }
];

export default function HeroCarousel() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI(x => (x + 1) % SLIDES.length), 5000);
    return () => clearInterval(t);
  }, []);
  const s = SLIDES[i];
  return (
    <section className="container-x mt-6">
      <div className={`rounded-2xl overflow-hidden bg-gradient-to-br ${s.bg} transition-all duration-700`}>
        <div className="grid md:grid-cols-2 items-center min-h-[360px] px-8 py-10 md:px-14">
          <div>
            <span className="pill bg-white text-brand-leaf border border-brand-leaf/20">{s.tag}</span>
            <h1 className="mt-3 text-3xl md:text-5xl font-bold text-brand-ink leading-tight">{s.title}</h1>
            <p className="mt-3 text-brand-body">{s.desc}</p>
            <Link href={s.cta} className="btn-primary mt-6">Shop Now</Link>
          </div>
          <div className="hidden md:block h-64 rounded-xl bg-white/50 backdrop-blur border border-white/60" />
        </div>
      </div>
      <div className="flex justify-center gap-2 mt-4">
        {SLIDES.map((_, idx) => (
          <button key={idx} onClick={() => setI(idx)} className={`h-2 rounded-full transition-all ${i === idx ? 'w-8 bg-brand-leaf' : 'w-2 bg-brand-line'}`} />
        ))}
      </div>
    </section>
  );
}
