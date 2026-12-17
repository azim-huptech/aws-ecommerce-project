import { Star } from 'lucide-react';

const REVIEWS = [
  { name: 'Priya S.', text: 'Love the Vitamin C face wash — skin feels fresh all day!', rating: 5 },
  { name: 'Rahul M.', text: 'Onion hair oil actually reduced my hair fall in 4 weeks.', rating: 5 },
  { name: 'Anita K.', text: 'Finally a brand I trust for my baby. Gentle & effective.', rating: 5 }
];

export default function Testimonials() {
  return (
    <section className="container-x mt-14">
      <h2 className="text-2xl font-semibold text-center">Loved by 1M+ Customers</h2>
      <div className="mt-8 grid md:grid-cols-3 gap-4">
        {REVIEWS.map(r => (
          <div key={r.name} className="card p-5">
            <div className="flex">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />)}</div>
            <p className="mt-3 text-sm text-brand-body">“{r.text}”</p>
            <div className="mt-3 text-sm font-medium">— {r.name}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
