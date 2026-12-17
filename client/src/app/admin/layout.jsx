'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/store/useAuth';

const LINKS = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/products', label: 'Products' },
  { href: '/admin/orders', label: 'Orders' },
  { href: '/admin/coupons', label: 'Coupons' }
];

export default function AdminLayout({ children }) {
  const user = useAuth(s => s.user);
  const refresh = useAuth(s => s.refresh);
  const router = useRouter();
  const path = usePathname();

  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => {
    if (user === null) return;
    if (user && user.role !== 'admin') router.push('/');
  }, [user, router]);

  if (!user) return <div className="container-x py-20 text-center">Loading...</div>;
  if (user.role !== 'admin') return null;

  return (
    <div className="container-x py-8 grid lg:grid-cols-[220px_1fr] gap-6">
      <aside className="space-y-1">
        <h2 className="font-semibold mb-3">Admin</h2>
        {LINKS.map(l => (
          <Link key={l.href} href={l.href} className={`block px-3 py-2 rounded-lg text-sm ${path === l.href ? 'bg-brand-leaf text-white' : 'hover:bg-brand-mist'}`}>
            {l.label}
          </Link>
        ))}
      </aside>
      <main>{children}</main>
    </div>
  );
}
