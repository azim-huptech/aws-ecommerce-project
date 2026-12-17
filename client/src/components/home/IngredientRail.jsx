import Link from 'next/link';

const ITEMS = [
  { name: 'Vitamin C', emoji: '🍊' },
  { name: 'Onion', emoji: '🧅' },
  { name: 'Ubtan', emoji: '🌾' },
  { name: 'Rice Water', emoji: '🌾' },
  { name: 'Tea Tree', emoji: '🌿' },
  { name: 'Aloe Vera', emoji: '🌵' },
  { name: 'Turmeric', emoji: '🌼' },
  { name: 'Niacinamide', emoji: '✨' }
];

export default function IngredientRail() {
  return (
    <section className="container-x mt-14">
      <h2 className="text-2xl font-semibold text-brand-ink">Shop by Ingredient</h2>
      <div className="mt-6 grid grid-cols-4 md:grid-cols-8 gap-4">
        {ITEMS.map(it => (
          <Link key={it.name} href={`/collections?ingredient=${encodeURIComponent(it.name)}`} className="text-center group">
            <div className="w-20 h-20 mx-auto rounded-full bg-brand-mist border border-brand-line flex items-center justify-center text-3xl group-hover:border-brand-leaf group-hover:scale-105 transition">
              {it.emoji}
            </div>
            <div className="mt-2 text-sm">{it.name}</div>
          </Link>
        ))}
      </div>
    </section>
  );
}
