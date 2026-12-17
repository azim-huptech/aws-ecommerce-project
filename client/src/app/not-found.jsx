import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="container-x py-24 text-center">
      <h1 className="text-5xl font-bold">404</h1>
      <p className="mt-3 text-brand-body">The page you're looking for doesn't exist.</p>
      <Link href="/" className="btn-primary mt-6 inline-flex">Back to Home</Link>
    </div>
  );
}
