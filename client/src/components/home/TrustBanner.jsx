import { TreePine, ShieldCheck, Leaf, Rabbit } from 'lucide-react';

const STATS = [
  { icon: TreePine, label: '500,000+ Trees Planted', color: 'text-brand-leaf' },
  { icon: ShieldCheck, label: '100% Toxin-Free', color: 'text-brand-sky' },
  { icon: Leaf, label: 'Dermatologically Tested', color: 'text-brand-leaf' },
  { icon: Rabbit, label: 'Cruelty-Free', color: 'text-brand-sky' }
];

export default function TrustBanner() {
  return (
    <section className="bg-brand-mist mt-16 py-14">
      <div className="container-x">
        <h2 className="text-center text-2xl md:text-3xl font-semibold">Goodness Inside, Trust Outside</h2>
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {STATS.map(s => (
            <div key={s.label} className="bg-white rounded-xl border border-brand-line p-6 text-center">
              <s.icon className={`w-10 h-10 mx-auto ${s.color}`} />
              <div className="mt-3 text-sm font-medium">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
