import Link from 'next/link';
import { Leaf, Instagram, Facebook, Youtube } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-brand-mist border-t border-brand-line mt-16">
      <div className="container-x py-12 grid grid-cols-2 md:grid-cols-5 gap-8 text-sm">
        <div className="col-span-2">
          <div className="flex items-center gap-2 font-bold text-xl text-brand-leaf"><Leaf className="w-6 h-6" /> Pureleaf</div>
          <p className="mt-3 text-brand-body max-w-sm">Nature-rooted skincare, dermatologically tested & 100% toxin-free. Made Safe certified.</p>
          <form className="mt-4 flex max-w-sm">
            <input type="email" placeholder="Your email" className="input rounded-r-none" />
            <button className="btn-primary rounded-l-none">Subscribe</button>
          </form>
          <div className="flex gap-3 mt-4 text-brand-body">
            <Instagram className="w-5 h-5" /><Facebook className="w-5 h-5" /><Youtube className="w-5 h-5" />
          </div>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Shop</h4>
          <ul className="space-y-2 text-brand-body">
            <li><Link href="/categories/face">Face</Link></li>
            <li><Link href="/categories/hair">Hair</Link></li>
            <li><Link href="/categories/body">Body</Link></li>
            <li><Link href="/categories/baby">Baby</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Company</h4>
          <ul className="space-y-2 text-brand-body">
            <li><Link href="/about">About</Link></li>
            <li><Link href="/contact">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Policies</h4>
          <ul className="space-y-2 text-brand-body">
            <li>Privacy</li>
            <li>Shipping</li>
            <li>Returns</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-brand-line">
        <div className="container-x py-4 text-xs text-brand-body flex justify-between">
          <span>© {new Date().getFullYear()} Pureleaf</span>
          <span>Visa · Mastercard · UPI · Stripe</span>
        </div>
      </div>
    </footer>
  );
}
