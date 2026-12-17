import { TreePine, Leaf, ShieldCheck, Heart } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="container-x py-12">
      <section className="text-center max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold">Rooted in Nature. Powered by Science.</h1>
        <p className="mt-4 text-brand-body text-lg">
          We make clean, toxin-free skincare backed by dermatologists and inspired by nature's best ingredients.
          Every purchase plants a tree.
        </p>
      </section>
      <section className="mt-14 grid md:grid-cols-4 gap-4">
        {[
          { icon: Leaf, title: 'Clean Formulations', text: 'No parabens, sulfates, mineral oil, SLS.' },
          { icon: ShieldCheck, title: 'Dermat Tested', text: 'Safe for sensitive skin, every age.' },
          { icon: TreePine, title: '500,000+ Trees', text: 'Planting one for every order shipped.' },
          { icon: Heart, title: 'Cruelty-Free', text: 'Never tested on animals.' }
        ].map(f => (
          <div key={f.title} className="card p-6 text-center">
            <f.icon className="w-10 h-10 mx-auto text-brand-leaf" />
            <h3 className="mt-3 font-semibold">{f.title}</h3>
            <p className="mt-1 text-sm text-brand-body">{f.text}</p>
          </div>
        ))}
      </section>
      <section className="mt-14 bg-brand-mist rounded-2xl p-10">
        <h2 className="text-2xl font-semibold">Our Mission</h2>
        <p className="mt-3 text-brand-body max-w-3xl">
          To make every home toxin-free by replacing harsh chemicals with nature's gentlest actives — without
          compromising on effectiveness. Sustainability is not a feature; it's our foundation.
        </p>
      </section>
    </div>
  );
}
