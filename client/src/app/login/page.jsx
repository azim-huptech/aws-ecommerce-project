'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import MathCaptcha from '@/components/ui/MathCaptcha';
import { useAuth } from '@/store/useAuth';

export default function LoginPage() {
  const router = useRouter();
  const login = useAuth(s => s.login);
  const [form, setForm] = useState({ email: '', password: '' });
  const [captcha, setCaptcha] = useState({ token: '', answer: '' });
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr(''); setLoading(true);
    try {
      await login({ ...form, captchaToken: captcha.token, captchaAnswer: captcha.answer });
      router.push('/');
    } catch (e) { setErr(e.message); } finally { setLoading(false); }
  };

  return (
    <div className="container-x py-12 flex justify-center">
      <form onSubmit={onSubmit} className="card p-8 w-full max-w-md space-y-4">
        <h1 className="text-2xl font-semibold">Welcome back</h1>
        <input type="email" required placeholder="Email" className="input" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
        <input type="password" required placeholder="Password" className="input" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
        <MathCaptcha value={captcha} onChange={setCaptcha} />
        {err && <div className="text-sm text-red-600">{err}</div>}
        <button disabled={loading} className="btn-primary w-full">{loading ? 'Signing in...' : 'Sign in'}</button>
        <p className="text-sm text-brand-body text-center">
          New here? <Link href="/signup" className="text-brand-leaf font-medium">Create account</Link>
        </p>
      </form>
    </div>
  );
}
